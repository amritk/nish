// What the relay starts from: its options (main.rs's `parse_options`, with
// grant.rs's caller's refusals), and its identity (tls.rs's tests): a minted
// self-signed certificate pinned by its own hash, a PEM pair loaded from
// disk and deliberately not pinned, the `--cert-out` bodies byte for byte,
// one of `--cert` and `--key` without the other refused, a key that is not
// the certificate's refused, and a renewal picked up, a half-written or
// crossed one kept away, and a missing file read as "unchanged".
import { mkdirSync, readFileSync, statMtimeSync, writeFileSync } from "nish:fs";
import { Secret, wipe } from "nish:secret";
import { Suite } from "nish/testing";
import {
  MILLIS_PER_DAY,
  RelayIdentity,
  RelaySource,
  RelayWatch,
  SELF_SIGNED_DAYS,
  relayCertOutBody,
  relayDottedHex,
  relayLoadPem,
  relayMintIdentity,
  relayRenew,
  relaySourceFrom,
} from "../../../examples/relay/identity";
import { RelayOptions, relayIsAddress, relayNamed, relayParseArgs, relaySplitSans } from "../../../examples/relay/options";
import { CA_PEM, CA_PKCS8_PEM, LEAF_PEM } from "../crypto_x509/fixtures";
import { fromHex } from "../crypto_x509/hex";
import { n32, n64 } from "../net_quic_frame/typed";

/** The options `argv` (after the program name) gives over the defaults: the refusal, or a summary. */
const parsed = (argv: string[]): string => {
  const o = new RelayOptions();
  relayParseArgs(o, argv, n32(0));
  if (o.error.length > 0) {
    return `error: ${o.error}`;
  }
  return `${o.port} ${o.bind} ${o.path} ${o.secret} ${o.certOut} ${o.cert} ${o.key} [${o.sans.join(",")}] ${o.offload} ${o.help}`;
};

/** Writes `text` to `path`, and fails a check when it cannot. */
const put = (t: Suite, path: string, text: string): void => {
  if (writeFileSync(path, text).isErr()) {
    t.ok(`${path} is written`, false);
  }
};

/**
 * One file as a failure detail shows it: its modification time, its length and
 * its text. The files here hold the public fixtures of `crypto_x509`, so a key
 * among them is no secret.
 */
const onDisk = (path: string): string => {
  const at = statMtimeSync(path);
  const when: string = at.isOk() ? `${at.value}` : `no mtime (error ${at.error})`;
  const text = readFileSync(path);
  if (text.isErr()) {
    return `${path}: ${when}, unreadable (error ${text.error})`;
  }
  return `${path}: ${when}, ${toI32(text.value.length)} bytes:\n${text.value}`;
};

/**
 * `t.ok` for a check of the PEM pair `source` names. A failure prints the error
 * the loader gave and both files as they are just after it, because "expected
 * true" cannot tell a wrong parse from another process writing the same files.
 */
const pairOk = (t: Suite, source: RelaySource, name: string, condition: boolean, error: string): void => {
  if (condition) {
    t.pass(name);
    return;
  }
  t.fail(name, `error "${error}"\n${onDisk(source.cert)}\n${onDisk(source.key)}`);
};

/** The option checks. */
const optionChecks = (t: Suite): void => {
  const none: string[] = [];
  t.eqStr("the defaults: port 4433, no bind, /cs, the development secret", parsed(none), "4433  /cs cs-dev-secret    [] false false");
  t.eqStr(
    "every option main.rs has",
    parsed(["--port", "5000", "--bind", "::1", "--path", "/play", "--secret", "s3", "--cert-out", "h.json", "--cert", "c.pem", "--key", "k.pem", "--san", "a", "--san", "b", "--offload"]),
    "5000 ::1 /play s3 h.json c.pem k.pem [a,b] true false"
  );
  t.eqStr("--help is a switch", parsed(["--help"]), "4433  /cs cs-dev-secret    [] false true");
  t.eqStr("an option without its value", parsed(["--port"]), "error: --port needs a value");
  t.eqStr("a port that is not one", parsed(["--port", "x"]), "error: bad port x");
  t.eqStr("a port past 65535", parsed(["--port", "65536"]), "error: bad port 65536");
  t.eqStr("a bind address that is a name", parsed(["--bind", "relay.local"]), "error: bad bind address relay.local");
  t.eqStr("an option main.rs does not have", parsed(["--verbose", "1"]), "error: unknown option --verbose");
  t.eqStr("a path that does not start with /", parsed(["--path", "cs"]), "error: bad path cs: a path starts with /");
  const sans: string[] = [];
  t.ok("a CS_RELAY_SAN list is taken", relaySplitSans(" 192.168.1.20, cs.local,,  ", sans));
  t.eqStr("CS_RELAY_SAN is split on commas and trimmed", sans.join("|"), "192.168.1.20|cs.local");
  let long: string = "a";
  for (let k: i32 = 0; k < 16; k++) {
    long = long + long;
  }
  t.ok("a CS_RELAY_SAN past 65535 bytes is refused, not dropped", toI32(long.length) === 65536 && !relaySplitSans(long, sans) && toI32(sans.length) === 2);
  // main.rs's san_tests: a LAN address is development, and a host name is not.
  t.ok("no SAN, address literals and localhost are development", !relayNamed(none) && !relayNamed(["192.168.1.20"]) && !relayNamed(["10.0.0.4", "172.17.0.1"]) && !relayNamed(["localhost"]) && !relayNamed(["fe80::1"]) && !relayNamed(["203.0.113.9"]));
  t.ok("a host name is a deployment", relayNamed(["cs-staging.example.com"]) && relayNamed(["192.168.1.20", "cs-staging.example.com"]));
  t.ok("an address literal is one, a name is not", relayIsAddress("::1") && relayIsAddress("127.0.0.1") && !relayIsAddress("localhost"));
};

/** The identity checks. */
const identityChecks = (t: Suite, dir: string): void => {
  t.eqStr("a certificate without its key is refused", relaySourceFrom("a.pem", "").error, "--cert needs --key: a certificate is not a key pair");
  t.eqStr("a key without its certificate is refused", relaySourceFrom("", "a.key").error, "--key needs --cert: a key is not a certificate");
  const self = relaySourceFrom("", "");
  t.ok("neither is the self-signed arrangement rather than an error", !self.pem && self.error.length === 0);

  const minted = new RelayIdentity();
  const key: Secret<u8[]> | null = relayMintIdentity(n64(0), minted);
  t.ok("a self-signed identity is minted", key !== null && toI32(minted.chain.length) === n32(1) && minted.pinned);
  if (key !== null) {
    wipe(key);
  }
  t.eqI32("pinned by its own hash: dotted hex of a SHA-256, 32 bytes and 31 separators", toI32(minted.hash.length), n32(95));
  t.eqI64("for thirteen days", minted.expiresAt, toI64(SELF_SIGNED_DAYS) * MILLIS_PER_DAY);
  t.eqStr("dotted hex", relayDottedHex(fromHex("abcd01")), "ab:cd:01");

  const pinned = new RelayIdentity();
  pinned.pinned = true;
  pinned.hash = "AB:CD";
  pinned.expiresAt = n64(1700000000000);
  t.eqStr("a pinned note carries the hash and when it dies", relayCertOutBody(pinned), '{"hash":"AB:CD","expiresAt":1700000000000}');
  t.eqStr("a trusted note writes a file with no hash in it", relayCertOutBody(new RelayIdentity()), '{"trusted":true}');

  mkdirSync(dir).isOk();
  const cert: string = `${dir}/chain.pem`;
  const keyFile: string = `${dir}/key.pem`;
  // The CA certificate and its own key: a pair that belongs together.
  put(t, cert, CA_PEM);
  put(t, keyFile, CA_PKCS8_PEM);
  const source = relaySourceFrom(cert, keyFile);
  const loaded = new RelayIdentity();
  const pem: Secret<u8[]> | null = relayLoadPem(source, loaded);
  pairOk(t, source, "a PEM pair on disk is loaded, and deliberately not pinned", pem !== null && toI32(loaded.chain.length) === n32(1) && !loaded.pinned && relayCertOutBody(loaded) === '{"trusted":true}', loaded.error);
  if (pem !== null) {
    wipe(pem);
  }
  const watch = new RelayWatch(source);
  pairOk(t, source, "and it is watchable", watch.mark() && !watch.changed(), loaded.error);
  const quiet = new RelayIdentity();
  const unchanged: Secret<u8[]> | null = relayRenew(watch, quiet);
  pairOk(t, source, "an unchanged pair is no renewal", unchanged === null && quiet.error.length === 0, quiet.error);
  if (unchanged !== null) {
    wipe(unchanged);
  }

  // The moment in the middle of a renewal: a chain created and not yet filled.
  put(t, cert, "");
  const half = new RelayIdentity();
  const halfKey: Secret<u8[]> | null = relayRenew(watch, half);
  pairOk(t, source, "a chain still being written is an error rather than an empty identity", halfKey === null && half.error === `${cert} holds no certificate; it is empty or still being written`, half.error);
  if (halfKey !== null) {
    wipe(halfKey);
  }
  pairOk(t, source, "and it is not marked seen, so the next poll looks again", watch.changed(), half.error);

  // A certificate the key does not belong to: an operator who copied one file before the other.
  put(t, cert, LEAF_PEM);
  const crossed = new RelayIdentity();
  const crossedKey: Secret<u8[]> | null = relayRenew(watch, crossed);
  pairOk(
    t,
    source,
    "a renewal whose key is not the certificate's is refused, and the identity serving is kept",
    crossedKey === null && crossed.error === `could not load ${cert} and ${keyFile}: the key is not the one the certificate names` && watch.changed(),
    crossed.error
  );
  if (crossedKey !== null) {
    wipe(crossedKey);
  }

  put(t, cert, `${CA_PEM}${LEAF_PEM}`);
  const renewed = new RelayIdentity();
  const next: Secret<u8[]> | null = relayRenew(watch, renewed);
  pairOk(t, source, "the finished pair is the renewal: a chain of two", next !== null && toI32(renewed.chain.length) === n32(2) && !watch.changed(), renewed.error);
  if (next !== null) {
    wipe(next);
  }

  put(t, keyFile, "not a key");
  const badKey = new RelayIdentity();
  const bad: Secret<u8[]> | null = relayRenew(watch, badKey);
  pairOk(t, source, "a key file with no P-256 key is an error", bad === null && badKey.error === `could not load ${cert} and ${keyFile}: ${keyFile} holds no P-256 private key`, badKey.error);
  if (bad !== null) {
    wipe(bad);
  }

  // At start-up a crossed pair is refused the same way, with nothing to fall back to.
  put(t, cert, LEAF_PEM);
  put(t, keyFile, CA_PKCS8_PEM);
  const atStart = new RelayIdentity();
  const startKey: Secret<u8[]> | null = relayLoadPem(source, atStart);
  pairOk(t, source, "at start-up a key that is not the certificate's is refused", startKey === null && atStart.error.endsWith("the key is not the one the certificate names"), atStart.error);
  if (startKey !== null) {
    wipe(startKey);
  }

  const gone = relaySourceFrom(`${dir}/none.pem`, `${dir}/none.key`);
  const missing = new RelayIdentity();
  const nothing: Secret<u8[]> | null = relayLoadPem(gone, missing);
  pairOk(t, gone, "files that are not there are an error rather than a panic", nothing === null && missing.error.startsWith(`could not load ${dir}/none.pem`), missing.error);
  if (nothing !== null) {
    wipe(nothing);
  }
  const goneWatch = new RelayWatch(gone);
  pairOk(t, gone, "and the watcher reads them as nothing having changed", !goneWatch.mark() && !goneWatch.changed(), missing.error);
};

/**
 * Every setup check.
 * @param t the suite the checks report to
 * @param dir the scratch directory the PEM pair is written under; each
 *   program that runs these checks names its own, since the renewal checks
 *   read another program's writes to a shared one as a renewal
 */
export const setupChecks = (t: Suite, dir: string): void => {
  optionChecks(t);
  identityChecks(t, dir);
};
