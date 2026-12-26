// `tlsClientCertificateFromPem`: the pairs it takes, and each it refuses. The
// PEM is OpenSSL's: `a` and `b` are P-256 keys with a self-signed certificate
// each, `c` the same on P-384.
import { Suite } from "nish/testing";
import { wipe } from "nish:secret";
import { x509ParseChain, x509ParseP256PrivateKey } from "nish/crypto/x509";
import { TlsClientCertificate } from "nish/net/tls/client";
import { tlsClientCertificateFromPem } from "nish/net/tls/client-auth";
import { toHex } from "../crypto_x509/hex";
import { secretHex } from "../net_tls_common/secrets";
import { CERT_A, CERT_B, CERT_C, KEY_A, KEY_A_PKCS8, KEY_A_ENCRYPTED, KEY_A_ENCRYPTED_SEC1, KEY_B, KEY_C } from "./pems";

const NO_KEY: string = "0000000000000000000000000000000000000000000000000000000000000000";

/** `chainPem`'s certificates in DER, as hex, one per line. */
const chainHex = (chainPem: string): string => {
  const lines: string[] = [];
  for (const certificate of x509ParseChain(chainPem) ?? []) {
    lines.push(toHex(certificate.der));
  }
  return lines.join("\n");
};

const keyHex = (keyPem: string): string => {
  const key = x509ParseP256PrivateKey(keyPem);
  if (key === null) {
    return "no key";
  }
  const hex: string = secretHex(key);
  wipe(key);
  return hex;
};

const taken = (t: Suite, name: string, chainPem: string, keyPem: string): void => {
  const own: TlsClientCertificate | null = tlsClientCertificateFromPem(chainPem, keyPem);
  if (own === null) {
    t.fail(name, "refused");
    return;
  }
  const lines: string[] = [];
  for (const der of own.chain) {
    lines.push(toHex(der));
  }
  t.eqStr(`${name}: the chain`, lines.join("\n"), chainHex(chainPem));
  t.eqStr(`${name}: the key`, secretHex(own.key), keyHex(keyPem));
  own.wipe();
  t.eqStr(`${name}: wiped`, secretHex(own.key), NO_KEY);
};

/** A chain file of `count` copies of `CERT_A`. */
const chainOf = (count: i32): string => {
  const certificates: string[] = [];
  for (let i: i32 = 0; i < count; i++) {
    certificates.push(CERT_A);
  }
  return certificates.join("\n");
};

const refused = (t: Suite, name: string, chainPem: string, keyPem: string): void => {
  t.ok(name, tlsClientCertificateFromPem(chainPem, keyPem) === null);
};

export const main = (): i32 => {
  const t = new Suite("tls client auth");
  taken(t, "a SEC 1 key", CERT_A, KEY_A);
  taken(t, "a PKCS #8 key", CERT_A, KEY_A_PKCS8);
  taken(t, "a chain of two, the second on P-384", `${CERT_A}\n${CERT_C}`, KEY_A);
  // A message holds 65,536 bytes: four, then three and two around each certificate.
  let der: i32 = 0;
  for (const certificate of x509ParseChain(CERT_A) ?? []) {
    der = toI32(certificate.der.length);
  }
  const most: i32 = toI32((65536 - 4) / (der + 5));
  taken(t, "the longest chain of its certificate", chainOf(most), KEY_A);
  refused(t, "a chain one certificate longer", chainOf(most + 1), KEY_A);
  refused(t, "no certificate", "", KEY_A);
  refused(t, "a key where the chain goes", KEY_A, KEY_A);
  refused(t, "a certificate cut short", CERT_A.slice(0, 200), KEY_A);
  refused(t, "a P-384 leaf", CERT_C, KEY_C);
  refused(t, "a P-384 leaf before the key's certificate", `${CERT_C}\n${CERT_A}`, KEY_A);
  refused(t, "no key", CERT_A, "");
  refused(t, "a P-384 key", CERT_A, KEY_C);
  refused(t, "an encrypted PKCS #8 key", CERT_A, KEY_A_ENCRYPTED);
  refused(t, "an encrypted SEC 1 key", CERT_A, KEY_A_ENCRYPTED_SEC1);
  refused(t, "another certificate's key", CERT_A, KEY_B);
  refused(t, "the key's certificate second", `${CERT_B}\n${CERT_A}`, KEY_A);
  return t.done();
};
