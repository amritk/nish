// What both halves of `net_http_fetch_tls`'s client use: `main.ts` against
// the HTTP/1.1 sites, `h2.ts` against the HTTP/2 one.

import { FetchSyncClient, HttpOptions, HttpRequest, HttpResponse } from "nish/net/fetch";
import { PkiRoots, pkiLoadRoots } from "nish/crypto/pki-roots";
import { sha256 } from "nish/crypto/sha256";

export const get = (url: string): HttpRequest => new HttpRequest("GET", url);

/** The whole body of `res`, or "<null>" when it is null or the read failed. */
export const bodyOf = (res: HttpResponse | null): string => {
  if (res === null) {
    return "<null>";
  }
  const b: u8[] | null = res.body.readAll(65536);
  return b !== null ? String.fromBytes(b, 0, toI32(b.length)) : "<null>";
};

export const conn = (res: HttpResponse | null): string => {
  if (res === null) {
    return "none";
  }
  const v: string | null = res.header("X-Conn");
  return v !== null ? v : "none";
};

export const fails = (client: FetchSyncClient, res: HttpResponse | null, code: i32): boolean => {
  if (res !== null || client.error !== code) {
    console.log(`  got ${res !== null ? `status ${res.status}` : "null"}, error ${client.error}: ${client.errorText}`);
    return false;
  }
  return true;
};

/** The SHA-256 of the subjectPublicKeyInfo of the first root in `pem`, or no bytes. */
export const rootKey = (pem: string): u8[] => {
  const roots: PkiRoots = pkiLoadRoots(pem, [], []);
  return toI32(roots.roots.length) > 0 ? sha256(roots.roots[0].spki) : [];
};

/** Options trusting the roots in `pem`, with no proxy from the environment. */
export const trusting = (pem: string): HttpOptions => {
  const options: HttpOptions = new HttpOptions();
  options.useEnvProxy = false;
  options.rootsPemPath = pem;
  options.connectTimeoutMs = 5000;
  options.readTimeoutMs = 5000;
  options.totalTimeoutMs = 20000;
  return options;
};
