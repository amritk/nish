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

const CERT_A: string = `-----BEGIN CERTIFICATE-----
MIIBfTCCASOgAwIBAgIUclcoLQCIqX3+vwIR8Q+qj4oBVdYwCgYIKoZIzj0EAwIw
EzERMA8GA1UEAwwIY2xpZW50LWEwIBcNMjYxMjI2MTIwMDUwWhgPMjEyNjEyMDIx
MjAwNTBaMBMxETAPBgNVBAMMCGNsaWVudC1hMFkwEwYHKoZIzj0CAQYIKoZIzj0D
AQcDQgAE941mojqogMdiUG7C5tKL1GEd1WMrzqpthlKS5m5OUoAo+0usN8QkwtaH
+cM2DuKd29e6X4NV9SBStUxH9Bi8wqNTMFEwHQYDVR0OBBYEFOyQ7OWTbd2190E0
xA55gxcOpuSlMB8GA1UdIwQYMBaAFOyQ7OWTbd2190E0xA55gxcOpuSlMA8GA1Ud
EwEB/wQFMAMBAf8wCgYIKoZIzj0EAwIDSAAwRQIhAJu3G1kTa4DWHn6FbCVKJ35M
AEsd4g9cuQZqLJt2YiqVAiA/Y7YH8+eKUeYY3mX6B5GEXvMBqPmSRtonICCujvza
jw==
-----END CERTIFICATE-----`;
const CERT_B: string = `-----BEGIN CERTIFICATE-----
MIIBfjCCASOgAwIBAgIUFbtbNFa8RBga+p4q6zuQmEPRwU4wCgYIKoZIzj0EAwIw
EzERMA8GA1UEAwwIY2xpZW50LWIwIBcNMjYxMjI2MTIwMDUwWhgPMjEyNjEyMDIx
MjAwNTBaMBMxETAPBgNVBAMMCGNsaWVudC1iMFkwEwYHKoZIzj0CAQYIKoZIzj0D
AQcDQgAEq6WbcDIJZQE0iuiGzGRzcY/h3rEiV5oDE5EsG8aGq2pwsZlbP2kukHz4
KziCsAvXMHTWDd+AWjNSIPHllfxuzqNTMFEwHQYDVR0OBBYEFHGEJjjT60zoyy6+
bp/YMGfa875QMB8GA1UdIwQYMBaAFHGEJjjT60zoyy6+bp/YMGfa875QMA8GA1Ud
EwEB/wQFMAMBAf8wCgYIKoZIzj0EAwIDSQAwRgIhAK/zi+mvRWvUptxZmW13EwYT
ezR2MkFOJlmE+J+46MNDAiEAuak9uRe5ryeejYXJRKJbMXaa/dmBLgYo9DlClOiB
ukY=
-----END CERTIFICATE-----`;
const CERT_C: string = `-----BEGIN CERTIFICATE-----
MIIBujCCAUCgAwIBAgIUGmidhOQEbPL/EExVJgLOZ98pTv4wCgYIKoZIzj0EAwIw
EzERMA8GA1UEAwwIY2xpZW50LWMwIBcNMjYxMjI2MTIwMDUwWhgPMjEyNjEyMDIx
MjAwNTBaMBMxETAPBgNVBAMMCGNsaWVudC1jMHYwEAYHKoZIzj0CAQYFK4EEACID
YgAElwb1Cgo3S/gvrCJ3jT5UfoGWQUMlhM5GHZ4ej/2n31BYvv/l88rHPFDN1c2x
monCBtAEaWlpqVAlTFLRxJg9BPbtAIVlg8lKZFjAjuhFNa/RwZgmew71MYPjXr4V
3Cxho1MwUTAdBgNVHQ4EFgQUqovkFXo/ajw7V+Btsh4soHryOrEwHwYDVR0jBBgw
FoAUqovkFXo/ajw7V+Btsh4soHryOrEwDwYDVR0TAQH/BAUwAwEB/zAKBggqhkjO
PQQDAgNoADBlAjEAx/0TGvu+G3pEE5fBxpFJhj0m/4b1SVwa8LGI/fqGLLNgOR2k
TtNtF81rnlpjQLECAjBlo+h3zE5jkDKWPg1WWuHTfU//9GgI5875f02RVtpAbfcm
xXgjKKZSVJ3u7Lt5yKA=
-----END CERTIFICATE-----`;
const KEY_A: string = `-----BEGIN EC PRIVATE KEY-----
MHcCAQEEILxH4CPKd0gvfpZkp0UuzPN5UZzS8GqjnfOa6QFuYI5xoAoGCCqGSM49
AwEHoUQDQgAE941mojqogMdiUG7C5tKL1GEd1WMrzqpthlKS5m5OUoAo+0usN8Qk
wtaH+cM2DuKd29e6X4NV9SBStUxH9Bi8wg==
-----END EC PRIVATE KEY-----`;
const KEY_A_PKCS8: string = `-----BEGIN PRIVATE KEY-----
MIGHAgEAMBMGByqGSM49AgEGCCqGSM49AwEHBG0wawIBAQQgvEfgI8p3SC9+lmSn
RS7M83lRnNLwaqOd85rpAW5gjnGhRANCAAT3jWaiOqiAx2JQbsLm0ovUYR3VYyvO
qm2GUpLmbk5SgCj7S6w3xCTC1of5wzYO4p3b17pfg1X1IFK1TEf0GLzC
-----END PRIVATE KEY-----`;
const KEY_A_ENCRYPTED: string = `-----BEGIN ENCRYPTED PRIVATE KEY-----
MIHsMFcGCSqGSIb3DQEFDTBKMCkGCSqGSIb3DQEFDDAcBAjq/GFoaBLaJQICCAAw
DAYIKoZIhvcNAgkFADAdBglghkgBZQMEASoEEO4s1zyikebPzqRGOyOauX8EgZBV
jdfdqSoEMM7Wv04gKT3VaRRGOKMj8+IQzP6930/C8UU5O9uZCM5uYJJuh7TBXSMe
x/Ez/wGArpN/2rd4P54mBpR6egDv5UgdTrQVcH2mxdZxRDyQDakW5+bS2RS2LMh5
Gz7SgNAilAfkL+j9VGvRzOg/q8RNntjaVEm6byxh5OOiF9HCRvr1VVUbCmL4q88=
-----END ENCRYPTED PRIVATE KEY-----`;
const KEY_A_ENCRYPTED_SEC1: string = `-----BEGIN EC PRIVATE KEY-----
Proc-Type: 4,ENCRYPTED
DEK-Info: AES-128-CBC,47A3DF14C6BA53948DBE2F41E0DD8B38

BbbDWftwPYQuCfNjkiiDL9oNGO1XRDoTHXnQ7ogpc7dr2OwjaQgAvQ4Q4CPTbC8T
wQb0eiGaOHuO0YOYBSpbqzKN1xM2NN/KLLrqsX4lZBBe+DvahW7YebRoTDaA3H8r
3bXuiIxmhr64x7fjsORzIGMWvzzLGV+pRfVP9OYOWoI=
-----END EC PRIVATE KEY-----`;
const KEY_B: string = `-----BEGIN EC PRIVATE KEY-----
MHcCAQEEIB5kQ4bc1QEdw/hpjHZjHhk+wIG0JAeIHryMd2m7E96YoAoGCCqGSM49
AwEHoUQDQgAEq6WbcDIJZQE0iuiGzGRzcY/h3rEiV5oDE5EsG8aGq2pwsZlbP2ku
kHz4KziCsAvXMHTWDd+AWjNSIPHllfxuzg==
-----END EC PRIVATE KEY-----`;
const KEY_C: string = `-----BEGIN EC PRIVATE KEY-----
MIGkAgEBBDBpBuvgKOYmkUEsXDec/spOPbYEO8F+86O/tz+QjPHYdJqJ6gZiWRo5
jR9kWAEZZNmgBwYFK4EEACKhZANiAASXBvUKCjdL+C+sIneNPlR+gZZBQyWEzkYd
nh6P/affUFi+/+Xzysc8UM3VzbGaicIG0ARpaWmpUCVMUtHEmD0E9u0AhWWDyUpk
WMCO6EU1r9HBmCZ7DvUxg+NevhXcLGE=
-----END EC PRIVATE KEY-----`;

/** 32 zero bytes. */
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

const refused = (t: Suite, name: string, chainPem: string, keyPem: string): void => {
  t.ok(name, tlsClientCertificateFromPem(chainPem, keyPem) === null);
};

export const main = (): i32 => {
  const t = new Suite("tls client auth");
  taken(t, "a SEC 1 key", CERT_A, KEY_A);
  taken(t, "a PKCS #8 key", CERT_A, KEY_A_PKCS8);
  taken(t, "a chain of two, the second on P-384", `${CERT_A}\n${CERT_C}`, KEY_A);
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
