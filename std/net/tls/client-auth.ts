/**
 * `nish/net/tls/client-auth` — reads the certificate a TLS client proves
 * itself with from PEM text, for `TlsClientConfig.clientCertificate`.
 *
 *     import { tlsClientCertificateFromPem } from "nish/net/tls/client-auth";
 *
 *     const own = tlsClientCertificateFromPem(chainPem, keyPem);
 *     if (own !== null) config.clientCertificate = own;
 *     // … and own.wipe() after the last connection that may send it.
 *
 * It is a module of its own because reading PEM needs the X.509 parser, which
 * `nish/net/tls/client` does without.
 *
 * **What it takes.** A P-256 key, unencrypted, whose public half is the first
 * certificate's: `ecdsa_secp256r1_sha256` is the one scheme the client signs
 * with. The check against the leaf turns a mismatched pair into an answer
 * here rather than an alert from the server after the handshake.
 */
import { Secret, wipe } from "nish:secret"
import { equalBytes } from "nish/bytes"
import { p256PublicKey } from "nish/crypto/p256"
import { X509Certificate, x509ParseChain, x509ParseP256PrivateKey } from "nish/crypto/x509"
import { TlsClientCertificate } from "nish/net/tls/client"

/** A typed zero: a bare literal is an `f64` under `--number-mode f64`. */
const TLS_CLIENT_AUTH_FROM: i32 = 0

/** Whether `key` is the private half of the public point `point`. */
const keyIsFor = (key: Secret<u8[]>, point: u8[]): boolean => {
  const own: u8[] | null = p256PublicKey(key)
  if (own === null || own.length !== point.length) {
    return false
  }
  return equalBytes(own, TLS_CLIENT_AUTH_FROM, point, TLS_CLIENT_AUTH_FROM, toI32(own.length))
}

/**
 * The client certificate in `chainPem` and `keyPem`, or `null` when the chain
 * holds no certificate or a malformed one, or is too long for one Certificate
 * message (`TlsClientCertificate.sendable`), or when the key is encrypted, is
 * not a P-256 key, or is not the first certificate's.
 *
 * Validity dates, key usage and who issued the chain are not checked: they
 * are the server's to judge. `keyPem` itself is the caller's string, which
 * nothing can wipe (X509-7 in docs/security/crypto-x509.md).
 *
 * @param chainPem The PEM `CERTIFICATE` blocks, the client's own first and each issuer after it.
 * @param keyPem The PEM text of the first certificate's key: `EC PRIVATE KEY` or unencrypted `PRIVATE KEY`.
 * @returns A new certificate, whose `wipe` the caller calls after the last connection, or `null`.
 */
export const tlsClientCertificateFromPem = (
  chainPem: string,
  keyPem: string
): TlsClientCertificate | null => {
  const parsed: X509Certificate[] = x509ParseChain(chainPem) ?? []
  if (parsed.length === 0) {
    return null
  }
  const first: X509Certificate = parsed[0]
  if (!first.p256) {
    return null
  }
  const key: Secret<u8[]> | null = x509ParseP256PrivateKey(keyPem)
  if (key === null) {
    return null
  }
  const own: TlsClientCertificate | null = keyIsFor(key, first.publicKey)
    ? new TlsClientCertificate(
        parsed.map((certificate: X509Certificate): u8[] => certificate.der),
        key
      )
    : null
  wipe(key)
  if (own !== null && !own.sendable()) {
    own.wipe()
    return null
  }
  return own
}
