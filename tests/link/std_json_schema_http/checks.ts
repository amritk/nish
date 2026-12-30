// The loader's checks, run in a child process against the server in server.ts.
import { SCHEMA_INVALID, SCHEMA_VALID, Schema, SchemaCompiler } from "nish/json-schema";
import { SchemaHttpLoader } from "nish/json-schema-http";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDocument } from "nish/json-value";
import { FetchSyncClient, HttpOptions, HttpRequest, HttpResponse } from "nish/net/fetch";
import { OutboundPolicy, outboundAddressAllowed } from "nish/net/outbound";
import { Suite } from "nish/testing";
import { netAddress } from "nish:net";
import { monotonicNanos } from "nish:process";

/** The verdict on `value`: `valid`, `invalid`, or why there is no schema. */
const verdict = (compiled: Result<Schema, string>, value: string): string => {
  if (compiled.isErr()) {
    return compiled.error;
  }
  const doc: JsonDocument = new JsonDocument(new JsonLimits());
  const root = doc.parseText(value);
  const result = compiled.value.validate(doc, root);
  if (result.state === SCHEMA_VALID) {
    return "valid";
  }
  return result.state === SCHEMA_INVALID ? "invalid" : result.reason;
};

/** The verdict on `value` of a schema that is `ref` alone. */
const ofRef = (web: SchemaHttpLoader, ref: string, value: string): string => {
  const doc: JsonDocument = new JsonDocument(new JsonLimits());
  const root = doc.parseText(`{ "$ref": "${ref}" }`);
  return verdict(web.compile(doc, root), value);
};

/** A new loader, as the constructor leaves it. */
const untouched = (): SchemaHttpLoader => new SchemaHttpLoader(new SchemaCompiler());

/** A loader that may fetch from this server's own address, and from no other host. */
const local = (): SchemaHttpLoader => {
  const web: SchemaHttpLoader = untouched();
  web.allowedHosts = ["127.0.0.1"];
  web.allowPrivateHosts = true;
  return web;
};

/** Whether `web`'s policy takes `address`, and "?" when it is none. */
const takes = (web: SchemaHttpLoader, address: string): string => {
  const bytes: u8[] = new Array<u8>(18);
  const policy: OutboundPolicy | null = web.clientOptions().outbound;
  if (policy === null || netAddress(bytes, address, 0) < 0) {
    return "?";
  }
  return outboundAddressAllowed(policy, bytes, 0) ? "taken" : "refused";
};

/** What the server answers for `path`, by a client with no policy. */
const ask = (port: i32, path: string): string => {
  const options: HttpOptions = new HttpOptions();
  options.useEnvProxy = false;
  const client: FetchSyncClient = new FetchSyncClient(options);
  const res: HttpResponse | null = client.fetch(new HttpRequest("GET", `http://127.0.0.1:${port}${path}`));
  const body: u8[] | null = res === null ? null : res.body.readAll(4096);
  const text: string = body === null ? client.errorText : String.fromBytes(body, 0, body.length);
  client.close();
  return text;
};

/** Off until turned on, and what a loader nothing was set on holds. */
const switches = (t: Suite, port: i32): void => {
  const at: string = `http://127.0.0.1:${port}/string.json`;
  const off: string = `${at}: not fetched: the loader is off until allowedHosts or remote is set`;
  t.eqStr("a new loader fetches nothing", ofRef(untouched(), at, "1"), off);
  const priv: SchemaHttpLoader = untouched();
  priv.allowPrivateHosts = true;
  t.eqStr("allowPrivateHosts does not turn it on", ofRef(priv, at, "1"), off);
  t.eqStr("and the server saw no request", ask(port, "/count?/string.json"), "0");
  const web: SchemaHttpLoader = untouched();
  t.ok("by default no host is named, and remote and private hosts are off", !web.remote && !web.allowPrivateHosts && web.allowedHosts.length === 0);
  t.ok(
    "by default the caps are the documented ones",
    web.maxBytes === 16777216 && web.maxFetches === 64 && web.timeoutMs === 30000,
  );
  t.eqStr("allowedHosts turns it on", ofRef(local(), at, '"a"'), "valid");
  t.eqStr("and the schema fetched is the one that holds", ofRef(local(), at, "1"), "invalid");
  const any: SchemaHttpLoader = untouched();
  any.remote = true;
  any.allowPrivateHosts = true;
  t.eqStr("remote turns it on for any host", ofRef(any, at, "1"), "invalid");
};

/** The hosts a reference and a redirect may name. */
const hosts = (t: Suite, port: i32): void => {
  const at: string = `http://127.0.0.1:${port}`;
  const web: SchemaHttpLoader = local();
  const named: string = `http://localhost:${port}/string.json`;
  t.contains("a host that is not listed is refused", ofRef(web, named, "1"), ": blocked: ");
  t.contains("and by a redirect too", ofRef(web, `${at}/to-name.json`, "1"), ": blocked: ");
  web.allowedHosts = ["127.0.0.1", "localhost"];
  t.eqStr("a redirect to a listed host is followed", ofRef(web, `${at}/to-name.json`, "1"), "invalid");
  t.eqStr("a redirect on one host is followed", ofRef(web, `${at}/moved.json`, "1"), "invalid");
  t.contains("a redirect without an end is not", ofRef(web, `${at}/round.json`, "1"), ": too many redirects: ");
};

/** The addresses refused, and what allowPrivateHosts lets through. */
const addresses = (t: Suite, port: i32): void => {
  const at: string = `http://127.0.0.1:${port}`;
  const web: SchemaHttpLoader = untouched();
  web.remote = true;
  for (const host of ["127.0.0.1", "localhost", "[::1]", "10.0.0.1", "192.168.0.1", "169.254.169.254", "[fe80::1]", "[fd00::1]"]) {
    t.contains(`${host} is refused`, ofRef(web, `http://${host}:${port}/string.json`, "1"), ": blocked: ");
  }
  web.allowedHosts = ["127.0.0.1"];
  t.contains("a listed host at a loopback address is refused", ofRef(web, `${at}/string.json`, "1"), ": blocked: ");
  web.allowPrivateHosts = true;
  t.eqStr("and let through with allowPrivateHosts", ofRef(web, `${at}/string.json`, "1"), "invalid");
  for (const address of ["127.0.0.1", "10.0.0.1", "192.168.0.1", "169.254.169.254", "::1", "fe80::1", "fd00::1"]) {
    t.eqStr(`allowPrivateHosts lets ${address} through`, takes(web, address), "taken");
    t.eqStr(`and without it ${address} is refused`, takes(untouched(), address), "refused");
  }
  t.eqStr("a public address is let through", takes(untouched(), "1.1.1.1"), "taken");

  // No public address answers here, so the loader's own options are taken and
  // the first hop's address alone is let past them; the second is not.
  const options: HttpOptions = untouched().clientOptions();
  const policy: OutboundPolicy | null = options.outbound;
  if (policy !== null) {
    policy.permit("127.0.0.1/32");
  }
  const client: FetchSyncClient = new FetchSyncClient(options);
  const first: HttpResponse | null = client.fetch(new HttpRequest("GET", `${at}/moved.json`));
  t.ok("the first hop is let through", first !== null && first.status === 200);
  const res: HttpResponse | null = client.fetch(new HttpRequest("GET", `${at}/to-other.json`));
  t.ok("a redirect to a private address is refused", res === null);
  t.contains("and says which address", client.errorText, "127.0.0.2");
  client.close();
};

/** The environment names a proxy; the loader does not use it. */
const proxies = (t: Suite, port: i32): void => {
  const at: string = `http://127.0.0.1:${port}`;
  const web: SchemaHttpLoader = local();
  t.eqStr("http is fetched past the environment's proxy", ofRef(web, `${at}/string.json`, "1"), "invalid");
  t.contains("https goes to the host itself, which speaks no TLS", ofRef(web, `https://127.0.0.1:${port}/string.json`, "1"), ": tls: ");
  t.eqStr("and the proxy saw no connection", ask(port, "/proxied"), "0");
  const client: FetchSyncClient = new FetchSyncClient(new HttpOptions());
  client.fetch(new HttpRequest("GET", `${at}/string.json`));
  client.fetch(new HttpRequest("GET", `https://127.0.0.1:${port}/string.json`));
  client.close();
  t.eqStr("which a client of the same environment does use", ask(port, "/proxied"), "2");
};

/** The caps on fetches, bytes and time. */
const caps = (t: Suite, port: i32): void => {
  const at: string = `http://127.0.0.1:${port}`;
  const few: SchemaHttpLoader = local();
  few.maxFetches = 2;
  t.eqStr("a third document is past maxFetches 2", ofRef(few, `${at}/link1.json`, "1"), `${at}/link3.json: more documents than maxFetches allows (2)`);
  t.eqStr("and is not asked for", ask(port, "/count?/link3.json"), "0");
  const three: SchemaHttpLoader = local();
  three.maxFetches = 3;
  const first: string = ofRef(three, `${at}/moved.json`, "1");
  t.eqStr("three are within maxFetches 3", ofRef(three, `${at}/link1.json`, "1"), "invalid");
  const third: string = ofRef(three, `${at}/number.yaml`, "1");
  t.eqStr("the count starts again with the next compile, used up or not", `${first}, ${third}`, "invalid, valid");

  const one: SchemaHttpLoader = local();
  one.maxBytes = 19;
  t.contains("a body past maxBytes is refused", ofRef(one, `${at}/string.json`, "1"), ": body too large: ");
  one.maxBytes = 20;
  t.eqStr("one of just maxBytes is not", ofRef(one, `${at}/string.json`, "1"), "invalid");
  const sum: SchemaHttpLoader = local();
  sum.maxBytes = 67;
  t.contains("the bytes of all the documents count together", ofRef(sum, `${at}/link1.json`, "1"), `${at}/link3.json: body too large: `);
  sum.maxBytes = 68;
  t.eqStr("and just maxBytes over all of them is taken", ofRef(sum, `${at}/link1.json`, "1"), "invalid");
  const large: SchemaHttpLoader = local();
  large.maxBytes = 20971520;
  t.eqStr("a document over the default maxBytes is taken once maxBytes is", ofRef(large, `${at}/big.json`, "1"), "invalid");
  const options: HttpOptions = large.clientOptions();
  const policy: OutboundPolicy | null = options.outbound;
  t.ok(
    "the policy has the loader's caps and no time of its own",
    policy !== null && policy.maxBodyBytes === 20971520 && policy.totalTimeoutMs === 0 && options.maxBodyBytes === 20971520,
  );
  t.eqI32("the client has no read timeout of its own", options.readTimeoutMs, 0);
  const wordy: SchemaHttpLoader = local();
  wordy.maxBytes = 30;
  t.eqStr("a redirect's body is not counted in maxBytes", ofRef(wordy, `${at}/moved-wordy.json`, "1"), "invalid");
  const terse: SchemaHttpLoader = local();
  terse.maxBytes = 29;
  t.contains("and one announced over maxBytes fails the fetch", ofRef(terse, `${at}/moved-wordy.json`, "1"), ": body too large: ");
  const spent: SchemaHttpLoader = local();
  spent.maxBytes = 48;
  t.eqStr("none is fetched once maxBytes is spent", ofRef(spent, `${at}/link1.json`, "1"), `${at}/link3.json: more bytes than maxBytes allows (48)`);

  const quick: SchemaHttpLoader = local();
  quick.timeoutMs = 400;
  const from: i64 = monotonicNanos();
  t.contains("a slow body is given up on at timeoutMs", ofRef(quick, `${at}/drip.json`, "1"), "total timeout: ");
  t.ok("and not after it", (monotonicNanos() - from) / 1000000 < 1900);
  const both: SchemaHttpLoader = local();
  // Each answers in 1,500 ms, so either alone is in time.
  both.timeoutMs = 2800;
  t.contains("the time is that of all the documents", ofRef(both, `${at}/slow1.json`, "1"), `${at}/slow2.json: total timeout: `);
  const never: SchemaHttpLoader = local();
  never.timeoutMs = 0;
  t.eqStr("a timeoutMs of 0 fetches nothing", ofRef(never, `${at}/no-suffix`, "1"), `${at}/no-suffix: not fetched within timeoutMs (0)`);
  t.eqStr("and is not no limit", ask(port, "/count?/no-suffix"), "0");
};

/** The limits on what the documents hold, which YAML's aliases can make far more than was fetched. */
const held = (t: Suite, port: i32): void => {
  const at: string = `http://127.0.0.1:${port}`;
  const long: string = "cannot be read as JSON values: a";
  t.eqStr("a YAML string of 1,048,576 bytes is taken", ofRef(local(), `${at}/string/1048576`, "1"), "valid");
  const text: string = `${at}/string/1048577`;
  t.eqStr("and a longer one refused", ofRef(local(), text, "1"), `${text}: ${long} string of more than 1048576 bytes`);
  t.eqStr("a YAML key of 1,048,576 bytes is taken", ofRef(local(), `${at}/key/1048576`, "1"), "valid");
  const key: string = `${at}/key/1048577`;
  t.eqStr("and a longer one is refused", ofRef(local(), key, "1"), `${key}: ${long} key of more than 1048576 bytes`);
  t.eqStr("a YAML number of 256 digits is taken", ofRef(local(), `${at}/number/256`, "1"), "valid");
  const digits: string = `${at}/number/257`;
  t.eqStr("and one of more is refused", ofRef(local(), digits, "1"), `${digits}: ${long} number of more than 256 bytes`);

  // many-text.json holds 32 bytes of text, and each document it names 4,047.
  const web: SchemaHttpLoader = local();
  web.maxBytes = 12172;
  t.contains("the text of all the documents counts together", ofRef(web, `${at}/many-text.json`, "1"), `${at}/text3: cannot be read as JSON values: 2:`);
  t.eqStr("and starts again with the next compile", ofRef(web, `${at}/text4`, "1"), "invalid");
  const enough: SchemaHttpLoader = local();
  enough.maxBytes = 12173;
  t.eqStr("just maxBytes of it is taken", ofRef(enough, `${at}/many-text.json`, "1"), "invalid");
  const mixed: SchemaHttpLoader = local();
  mixed.maxBytes = 4085;
  t.eqStr("that of a JSON document too", ofRef(mixed, `${at}/mixed.json`, "1"), `${at}/string.json: the documents hold more text than maxBytes allows (4085)`);
  mixed.maxBytes = 4086;
  t.eqStr("and just maxBytes of the two is taken", ofRef(mixed, `${at}/mixed.json`, "1"), "invalid");
  const full: SchemaHttpLoader = local();
  t.contains("the values of all the documents count together", ofRef(full, `${at}/many-values.json`, "1"), `${at}/values3: cannot be read as JSON values: `);
  t.eqStr("and start again with the next compile", ofRef(full, `${at}/values4`, "1"), "valid");
};

/** One fetch per URI, over the references of a schema and over compiles. */
const once = (t: Suite, port: i32): void => {
  const at: string = `http://127.0.0.1:${port}`;
  const web: SchemaHttpLoader = local();
  t.eqStr("three references to one document hold", ofRef(web, `${at}/twice.json`, "1"), "invalid");
  t.eqStr("and again in a second compile", ofRef(web, `${at}/twice.json`, '"a"'), "valid");
  t.eqStr("the document that names it was fetched once", ask(port, "/count?/twice.json"), "1");
  t.eqStr("and so was the one it names", ask(port, "/count?/part.json"), "1");
  // `/dir/part.json` takes a number and `/part.json` does not.
  t.eqStr("a redirected document's references start from the URL asked for", ofRef(local(), `${at}/moved-link.json`, "1"), "invalid");
};

/** What an answer may be. */
const answers = (t: Suite, port: i32): void => {
  const at: string = `http://127.0.0.1:${port}`;
  t.eqStr("a YAML document holds", ofRef(local(), `${at}/number.yaml`, "1"), "valid");
  t.eqStr("and refuses", ofRef(local(), `${at}/number.yaml`, '"a"'), "invalid");
  t.eqStr("a path with no extension is read as YAML when it is not JSON", ofRef(local(), `${at}/no-suffix`, "1"), "valid");
  t.eqStr("a .json path is JSON only", ofRef(local(), `${at}/not-json.json`, "1"), `${at}/not-json.json: not JSON: 1:2 (code -1)`);
  t.contains("YAML with an error", ofRef(local(), `${at}/not-yaml.yaml`, "1"), `${at}/not-yaml.yaml: not YAML: `);
  t.eqStr("two YAML documents", ofRef(local(), `${at}/two.yaml`, "1"), `${at}/two.yaml: the answer holds more than one YAML document`);
  t.eqStr("a status other than 200", ofRef(local(), `${at}/none.json`, "1"), `${at}/none.json: the server answered with the status 404`);
  t.eqStr("an empty answer", ofRef(local(), `${at}/empty.json`, "1"), `${at}/empty.json: the answer is empty`);
  const secret: string = `http://user:word@127.0.0.1:${port}/none.json?key=token`;
  t.eqStr("an error holds the whole URL", ofRef(local(), secret, "1"), `${secret}: the server answered with the status 404`);
  t.eqStr("and its user and password are not sent", ask(port, "/authorized"), "0");
  const named: HttpRequest = new HttpRequest("GET", `${at}/string.json`);
  named.header("Authorization", "Basic dXNlcjp3b3Jk");
  const client: FetchSyncClient = new FetchSyncClient(new HttpOptions());
  client.options.useEnvProxy = false;
  client.fetch(named);
  client.close();
  t.eqStr("which the server would have counted", ask(port, "/authorized"), "1");
  const other: string = "file:///etc/hostname: only http and https URLs are fetched; give the compiler this document with addResource";
  t.eqStr("a file URL in the schema", ofRef(local(), "file:///etc/hostname", "1"), other);
  t.eqStr("a file URL in a fetched document", ofRef(local(), `${at}/file.json`, "1"), other);
  t.contains("another scheme", ofRef(local(), "urn:example:order", "1"), "urn:example:order: only http and https URLs");
  t.contains("a server that is not there", ofRef(local(), "http://127.0.0.1:1/a.json", "1"), "http://127.0.0.1:1/a.json: refused: ");
};

/** Every check, against the server on `port`. */
export const checks = (t: Suite, port: i32): void => {
  switches(t, port);
  hosts(t, port);
  addresses(t, port);
  proxies(t, port);
  caps(t, port);
  held(t, port);
  once(t, port);
  answers(t, port);
};
