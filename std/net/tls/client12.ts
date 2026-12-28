/**
 * `nish/net/tls/client12` — the TLS 1.2 half of the client handshake, for a
 * `TlsClient` whose configuration allows TLS 1.2 and whose server picked it:
 * from the ServerHello to the server's Finished, under the profile of
 * `docs/wp75-tls-client-reach.md` and nothing wider.
 *
 *     ClientHello           -------->
 *                                          ServerHello, Certificate,
 *                           <--------      ServerKeyExchange, [CertificateRequest],
 *                                          ServerHelloDone
 *     [empty Certificate], ClientKeyExchange,
 *     ChangeCipherSpec, Finished  -->
 *                           <--------      ChangeCipherSpec, Finished
 *
 * A program does not use this module. `nish/net/tls/client` offers TLS 1.2,
 * decides whether a ServerHello may be answered with it, and hands the
 * messages here; `nish/net/tls/record-client` carries the records and the two
 * ChangeCipherSpec records, which are not handshake messages.
 *
 * **The server is authenticated before anything answers it.** The
 * ServerKeyExchange signature covers both randoms and the server's share, so
 * `checkSignature` can be asked as soon as ServerHelloDone is read, and the
 * client's own key exchange is written only after the caller has accepted the
 * signature and the chain.
 *
 * **What is refused.** Any suite, curve or signature outside the profile, a
 * ServerHello without `extended_master_secret` or `renegotiation_info`, an
 * echoed session id, compression, an exchange whose result is zero, and every
 * message out of its place. A HelloRequest is ignored while the server's
 * flight is being read, up to 16 of them, and after the handshake; it is never
 * hashed (RFC 5246 §7.4.1.1).
 *
 * **Secrets.** The pre-master secret lives for one call and the traffic keys
 * for another, each wiped before it returns. The master secret is a `Secret`
 * that is wiped once the server's Finished is checked, or by `wipe`.
 *
 * Written from RFC 5246, RFC 8422, RFC 7627 and RFC 5746, not ported from
 * another implementation.
 */
import { Secret, expose, exposeWith, secret, wipe } from "nish:secret"
import { tryCopyBytes } from "nish/bytes"
import { timingSafeEqualAt } from "nish/crypto/ct"
import { p256Ecdh, p256PublicKey, p256VerifySha256 } from "nish/crypto/p256"
import {
  RSA_HASH_SHA256,
  RSA_HASH_SHA384,
  RSA_HASH_SHA512,
  RsaPublicKey,
  rsaParsePublicKey,
  rsaVerifyPkcs1v15,
  rsaVerifyPss,
} from "nish/crypto/rsa"
import { SHA256_SIZE } from "nish/crypto/sha256"
import { SHA384_SIZE, SHA512_SIZE } from "nish/crypto/sha512"
import { x25519, x25519Base } from "nish/crypto/x25519"
import {
  X509Certificate,
  X509_KEY_P256,
  X509_KEY_RSA,
  x509DerSignatureRSWidth,
  x509ParseCertificate,
} from "nish/crypto/x509"
import { tlsHeldCopyOver, tlsIsZeroSecret, tlsZeroHeld } from "nish/net/tls"
import {
  TLS_ALERT_BAD_CERTIFICATE,
  TLS_ALERT_DECODE_ERROR,
  TLS_ALERT_DECRYPT_ERROR,
  TLS_ALERT_HANDSHAKE_FAILURE,
  TLS_ALERT_ILLEGAL_PARAMETER,
  TLS_ALERT_INTERNAL_ERROR,
  TLS_ALERT_UNEXPECTED_MESSAGE,
  TLS_ALERT_UNSUPPORTED_EXTENSION,
  TLS_GROUP_SECP256R1,
  TLS_GROUP_X25519,
  TLS_HANDSHAKE_CERTIFICATE,
  TLS_HANDSHAKE_CERTIFICATE_REQUEST,
  TLS_HANDSHAKE_FINISHED,
  TLS_HANDSHAKE_HELLO_REQUEST,
  TLS_HANDSHAKE_SERVER_HELLO_DONE,
  TLS_HANDSHAKE_SERVER_KEY_EXCHANGE,
  TLS_P256_SHARE_SIZE,
  TLS_RANDOM_SIZE,
  TLS_SIGNATURE_ECDSA_SECP256R1_SHA256,
  TLS_SIGNATURE_RSA_PKCS1_SHA256,
  TLS_SIGNATURE_RSA_PKCS1_SHA384,
  TLS_SIGNATURE_RSA_PKCS1_SHA512,
  TLS_SIGNATURE_RSA_PSS_RSAE_SHA256,
  TLS_SIGNATURE_RSA_PSS_RSAE_SHA384,
  TLS_SIGNATURE_RSA_PSS_RSAE_SHA512,
  TLS_X25519_SHARE_SIZE,
  TlsServerFlightView,
  tls12ReadCertificate,
  tls12ReadCertificateRequest,
  tls12ReadServerHello,
  tls12ReadServerKeyExchange,
  tls12WriteClientKeyExchange,
  tls12WriteEmptyCertificate,
  tlsCopyCertificates,
  tlsCopyWindow,
  tlsWindowString,
  tlsWriteFinished,
} from "nish/net/tls/codec"
import {
  TLS12_ECDHE_ECDSA_AES_128_GCM_SHA256,
  TLS12_ECDHE_ECDSA_AES_256_GCM_SHA384,
  TLS12_ECDHE_ECDSA_CHACHA20_POLY1305_SHA256,
  TLS12_ECDHE_RSA_AES_128_GCM_SHA256,
  TLS12_ECDHE_RSA_AES_256_GCM_SHA384,
  TLS12_ECDHE_RSA_CHACHA20_POLY1305_SHA256,
  TLS12_MASTER_SECRET_SIZE,
  TLS12_VERIFY_DATA_SIZE,
  tls12ExtendedMasterSecret,
  tls12KeysInto,
  tls12SuiteHashLength,
  tls12SuiteIvLength,
  tls12SuiteKeyLength,
  tls12VerifyData,
} from "nish/net/tls/prf12"
import { Tls12RecordProtection } from "nish/net/tls/record12"
import { TlsTranscript } from "nish/net/tls/schedule"

/** Nothing read yet: the next message is the ServerHello. */
const TLS12_STEP_SERVER_HELLO: i32 = 0
const TLS12_STEP_CERTIFICATE: i32 = 1
const TLS12_STEP_KEY_EXCHANGE: i32 = 2
/** A CertificateRequest, at most one, or ServerHelloDone. */
const TLS12_STEP_HELLO_DONE: i32 = 3
/** The server's flight is read and the client's is not yet written. */
const TLS12_STEP_AUTH: i32 = 4
const TLS12_STEP_CLIENT_FINISHED: i32 = 5
const TLS12_STEP_SERVER_FINISHED: i32 = 6
const TLS12_STEP_DONE: i32 = 7
const TLS12_STEP_WIPED: i32 = 8

/** A typed zero for the offsets below: a bare literal is an `f64` under `--number-mode f64`. */
const TLS12_CLIENT_FROM: i32 = 0

/** Where a message's body starts, past its handshake header. */
const TLS12_BODY: i32 = 4

/** The bytes of a ServerKeyExchange before its point: the curve type, the named curve and the point's length. */
const TLS12_PARAMS_HEAD: i32 = 4

/** An ECDSA signature's `r` and `s` width on P-256, in bytes. */
const TLS12_P256_WIDTH: i32 = 32

/**
 * The TLS 1.2 suites a client that allows TLS 1.2 offers, most preferred
 * first: the six of the profile, AES-128 before AES-256 before ChaCha20 as
 * the TLS 1.3 suites are ordered, ECDSA before RSA within each.
 *
 * @returns A fresh array of the six code points.
 */
export const tls12OfferedSuites = (): i32[] => [
  TLS12_ECDHE_ECDSA_AES_128_GCM_SHA256,
  TLS12_ECDHE_RSA_AES_128_GCM_SHA256,
  TLS12_ECDHE_ECDSA_AES_256_GCM_SHA384,
  TLS12_ECDHE_RSA_AES_256_GCM_SHA384,
  TLS12_ECDHE_ECDSA_CHACHA20_POLY1305_SHA256,
  TLS12_ECDHE_RSA_CHACHA20_POLY1305_SHA256,
]

/**
 * How many HelloRequests the server's flight may carry, as many as
 * `TLS_RECORD_IDLE_LIMIT` lets through in a row once the handshake is over. An
 * honest server sends none, and without a limit one that only sends them would
 * hold a caller without a deadline for ever.
 */
const TLS12_HELLO_REQUEST_LIMIT: i32 = 16

/** Whether `suite` is authenticated by an ECDSA certificate; the profile's others are by an RSA one. */
const suiteIsEcdsa = (suite: i32): boolean =>
  suite === TLS12_ECDHE_ECDSA_AES_128_GCM_SHA256 ||
  suite === TLS12_ECDHE_ECDSA_AES_256_GCM_SHA384 ||
  suite === TLS12_ECDHE_ECDSA_CHACHA20_POLY1305_SHA256

/** Whether the profile lets a ServerKeyExchange be signed with `scheme`. P-384 is offered for the chain alone. */
const signsKeyExchange = (scheme: i32): boolean =>
  scheme === TLS_SIGNATURE_ECDSA_SECP256R1_SHA256 ||
  scheme === TLS_SIGNATURE_RSA_PSS_RSAE_SHA256 ||
  scheme === TLS_SIGNATURE_RSA_PSS_RSAE_SHA384 ||
  scheme === TLS_SIGNATURE_RSA_PSS_RSAE_SHA512 ||
  scheme === TLS_SIGNATURE_RSA_PKCS1_SHA256 ||
  scheme === TLS_SIGNATURE_RSA_PKCS1_SHA384 ||
  scheme === TLS_SIGNATURE_RSA_PKCS1_SHA512

/** Whether `signature` under `scheme` verifies over `content` with the RSA key `key`. */
const verifyRsaSignature = (key: RsaPublicKey, scheme: i32, content: u8[], signature: u8[]): boolean => {
  if (scheme === TLS_SIGNATURE_RSA_PSS_RSAE_SHA256) {
    return rsaVerifyPss(key, RSA_HASH_SHA256, SHA256_SIZE, content, signature)
  }
  if (scheme === TLS_SIGNATURE_RSA_PSS_RSAE_SHA384) {
    return rsaVerifyPss(key, RSA_HASH_SHA384, SHA384_SIZE, content, signature)
  }
  if (scheme === TLS_SIGNATURE_RSA_PSS_RSAE_SHA512) {
    return rsaVerifyPss(key, RSA_HASH_SHA512, SHA512_SIZE, content, signature)
  }
  if (scheme === TLS_SIGNATURE_RSA_PKCS1_SHA256) {
    return rsaVerifyPkcs1v15(key, RSA_HASH_SHA256, content, signature)
  }
  if (scheme === TLS_SIGNATURE_RSA_PKCS1_SHA384) {
    return rsaVerifyPkcs1v15(key, RSA_HASH_SHA384, content, signature)
  }
  return (
    scheme === TLS_SIGNATURE_RSA_PKCS1_SHA512 && rsaVerifyPkcs1v15(key, RSA_HASH_SHA512, content, signature)
  )
}

/**
 * The client side of one TLS 1.2 handshake, sans-IO, from the ServerHello on.
 * Every method that can refuse answers the alert to send, 0 for none, and the
 * caller must drop the handshake after an alert.
 */
export class Tls12ClientHandshake {
  /** The master secret, from `secondFlight` until the server's Finished is checked. */
  private readonly master: Secret<u8[]>
  private transcript: TlsTranscript
  /** The server message last read, as windows into the caller's buffer. */
  private view: TlsServerFlightView
  private clientRandom: u8[]
  private serverRandom: u8[]
  /** What the ClientHello's `supported_groups` listed. */
  private groups: i32[]
  /** The ALPN protocol the server picked, or empty. */
  alpnChosen: string = ""
  /** The server's DER certificates, leaf first, once its Certificate is read. */
  certificates: u8[][]
  private serverShare: u8[]
  /** What that signature covers (RFC 8422 §5.4): the client's random, the server's, then the curve and the point. */
  content: u8[]
  /** The signature, as it came on the wire. */
  signature: u8[]
  /** One of the `TLS12_STEP_*` values: which message comes next. */
  private step: i32 = 0
  /** The suite the server picked, one of the six of `nish/net/tls/prf12`; 0 before its ServerHello is accepted. */
  suite: i32 = 0
  private hashLength: i32 = 0
  /** The group the server picked, `TLS_GROUP_X25519` or `TLS_GROUP_SECP256R1`, once its ServerKeyExchange is read. */
  group: i32 = 0
  /** The scheme the ServerKeyExchange is signed with, one of `TLS_SIGNATURE_*`. */
  scheme: i32 = 0
  /** Whether the server asked for a certificate, which an empty one answers. */
  private requested: boolean = false
  /** HelloRequests ignored in the server's flight, against `TLS12_HELLO_REQUEST_LIMIT`. */
  private helloRequests: i32 = 0

  /**
   * A handshake for the ClientHello that carried `clientRandom` and `groups`.
   *
   * @param clientRandom The ClientHello's 32-byte random; kept, not copied.
   * @param groups The groups the ClientHello offered; kept, not copied.
   */
  constructor(clientRandom: u8[], groups: i32[]) {
    this.master = secret(new Array<u8>(TLS12_MASTER_SECRET_SIZE))
    this.transcript = new TlsTranscript(SHA256_SIZE)
    this.view = new TlsServerFlightView()
    this.clientRandom = clientRandom
    this.serverRandom = []
    this.groups = groups
    this.certificates = []
    this.serverShare = []
    this.content = []
    this.signature = []
  }

  /**
   * Reads the ServerHello that picks TLS 1.2, and starts the transcript with
   * the ClientHello it answers. The caller has already judged the version: no
   * `supported_versions`, no downgrade sentinel, `legacy_version` 0x0303 and
   * no HelloRetryRequest before it.
   *
   * @param message The buffer the ServerHello starts at the front of, handshake header first.
   * @param length How many bytes its body is, past the header.
   * @param hello The ClientHello as sent, handshake header first.
   * @param sessionId The session id that ClientHello carried.
   * @param sentServerName Whether that ClientHello carried `server_name`.
   * @param alpn The protocols that ClientHello offered; empty if it carried no ALPN.
   * @returns 0, or the alert to send.
   */
  serverHello(
    message: u8[],
    length: i32,
    hello: u8[],
    sessionId: u8[],
    sentServerName: boolean,
    alpn: string[]
  ): i32 {
    const view: TlsServerFlightView = this.view
    if (this.step !== TLS12_STEP_SERVER_HELLO) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    tls12ReadServerHello(view, message, TLS12_BODY, length)
    if (view.alert !== 0) {
      return view.alert
    }
    if (view.extensionAlert !== 0) {
      return view.extensionAlert
    }
    const sessionIdLength: i32 = toI32(sessionId.length)
    if (
      sessionIdLength > 0 &&
      view.sessionIdLength === sessionIdLength &&
      timingSafeEqualAt(message, view.sessionIdAt, sessionId, TLS12_CLIENT_FROM, sessionIdLength)
    ) {
      // An echo resumes a session (RFC 5246 §7.4.1.3), and the client has none.
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    const hashLength: i32 = tls12SuiteHashLength(view.suite)
    if (view.compression !== 0 || hashLength === 0) {
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    if (!view.hasExtendedMasterSecret || !view.hasRenegotiationInfo) {
      return TLS_ALERT_HANDSHAKE_FAILURE
    }
    if (view.serverNameAcknowledged && !sentServerName) {
      return TLS_ALERT_UNSUPPORTED_EXTENSION
    }
    if (view.hasAlpn) {
      if (toI32(alpn.length) === 0) {
        return TLS_ALERT_UNSUPPORTED_EXTENSION
      }
      const chosen: string = tlsWindowString(message, view.alpnAt, view.alpnLength)
      if (alpn.indexOf(chosen) < 0) {
        return TLS_ALERT_ILLEGAL_PARAMETER
      }
      this.alpnChosen = chosen
    }
    this.suite = view.suite
    this.hashLength = hashLength
    this.serverRandom = tlsCopyWindow(message, view.randomAt, TLS_RANDOM_SIZE)
    this.transcript.reset(hashLength)
    this.step = TLS12_STEP_CERTIFICATE
    return this.transcript.tryUpdate(hello, TLS12_CLIENT_FROM, toI32(hello.length))
      ? this.hashMessage(message, length)
      : TLS_ALERT_INTERNAL_ERROR
  }

  /**
   * Reads the next handshake message after the ServerHello.
   *
   * @param type The message's type, from its header.
   * @param message The buffer the message starts at the front of, handshake header first.
   * @param length How many bytes its body is, past the header.
   * @returns 0, or the alert to send: `unexpected_message` for one out of its place.
   */
  receive(type: i32, message: u8[], length: i32): i32 {
    if (type === TLS_HANDSHAKE_HELLO_REQUEST) {
      return this.helloRequest(length)
    }
    let alert: i32 = TLS_ALERT_UNEXPECTED_MESSAGE
    if (this.step === TLS12_STEP_CERTIFICATE && type === TLS_HANDSHAKE_CERTIFICATE) {
      alert = this.certificate(message, length)
    } else if (this.step === TLS12_STEP_KEY_EXCHANGE && type === TLS_HANDSHAKE_SERVER_KEY_EXCHANGE) {
      alert = this.keyExchange(message, length)
    } else if (this.step === TLS12_STEP_HELLO_DONE && type === TLS_HANDSHAKE_CERTIFICATE_REQUEST) {
      alert = this.certificateRequest(message, length)
    } else if (this.step === TLS12_STEP_HELLO_DONE && type === TLS_HANDSHAKE_SERVER_HELLO_DONE) {
      alert = length === 0 ? 0 : TLS_ALERT_DECODE_ERROR
      this.step = TLS12_STEP_AUTH
    } else if (this.step === TLS12_STEP_SERVER_FINISHED && type === TLS_HANDSHAKE_FINISHED) {
      // Nothing after it reads the transcript, so it is not hashed.
      return this.finished(message, length)
    }
    return alert === 0 ? this.hashMessage(message, length) : alert
  }

  /**
   * Whether the server's flight is read and waits for the caller's verdict.
   *
   * @returns true from the ServerHelloDone until the client's second flight is written
   */
  awaitsAuth(): boolean {
    return this.step === TLS12_STEP_AUTH
  }

  /**
   * Whether the server's Finished was read and checked.
   *
   * @returns true once the handshake is complete
   */
  isDone(): boolean {
    return this.step === TLS12_STEP_DONE
  }

  /**
   * A HelloRequest: ignored, and never hashed, while the server's flight is
   * read and once the handshake is over. Between the client's Finished and
   * the server's it is refused, because the ChangeCipherSpec there is followed
   * by the Finished and by nothing else.
   *
   * Those in the flight are counted here, over the whole flight: the record
   * layer sees records, and one may hold many of these or a part of one. After
   * the handshake each counts against the record layer's idle limit instead.
   */
  private helloRequest(length: i32): i32 {
    if (this.step >= TLS12_STEP_AUTH && this.step !== TLS12_STEP_DONE) {
      return TLS_ALERT_UNEXPECTED_MESSAGE
    }
    if (length !== 0) {
      return TLS_ALERT_DECODE_ERROR
    }
    if (this.step !== TLS12_STEP_DONE) {
      const seen: i32 = this.helloRequests
      if (seen >= TLS12_HELLO_REQUEST_LIMIT) {
        return TLS_ALERT_UNEXPECTED_MESSAGE
      }
      this.helloRequests = seen + 1
    }
    return 0
  }

  private certificate(message: u8[], length: i32): i32 {
    const view: TlsServerFlightView = this.view
    tls12ReadCertificate(view, message, TLS12_BODY, length)
    if (view.alert !== 0) {
      return view.alert
    }
    this.certificates = tlsCopyCertificates(view)
    this.step = TLS12_STEP_KEY_EXCHANGE
    return 0
  }

  private keyExchange(message: u8[], length: i32): i32 {
    const view: TlsServerFlightView = this.view
    tls12ReadServerKeyExchange(view, message, TLS12_BODY, length)
    if (view.alert !== 0) {
      return view.alert
    }
    if (view.extensionAlert !== 0) {
      return view.extensionAlert
    }
    const shareLength: i32 = view.shareLength
    const fits: boolean =
      (view.shareGroup === TLS_GROUP_X25519 && shareLength === TLS_X25519_SHARE_SIZE) ||
      (view.shareGroup === TLS_GROUP_SECP256R1 && shareLength === TLS_P256_SHARE_SIZE)
    if (
      !fits ||
      shareLength < 0 ||
      shareLength > 255 ||
      this.groups.indexOf(view.shareGroup) < 0 ||
      !signsKeyExchange(view.scheme)
    ) {
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    const signed: u8[] = new Array<u8>(toU16(2 * TLS_RANDOM_SIZE + TLS12_PARAMS_HEAD + shareLength))
    if (
      !tryCopyBytes(signed, TLS12_CLIENT_FROM, this.clientRandom, TLS12_CLIENT_FROM, TLS_RANDOM_SIZE) ||
      !tryCopyBytes(signed, TLS_RANDOM_SIZE, this.serverRandom, TLS12_CLIENT_FROM, TLS_RANDOM_SIZE) ||
      !tryCopyBytes(signed, 2 * TLS_RANDOM_SIZE, message, TLS12_BODY, TLS12_PARAMS_HEAD + shareLength)
    ) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    this.content = signed
    this.group = view.shareGroup
    this.serverShare = tlsCopyWindow(message, view.shareAt, shareLength)
    this.scheme = view.scheme
    this.signature = tlsCopyWindow(message, view.signatureAt, view.signatureLength)
    this.step = TLS12_STEP_HELLO_DONE
    return 0
  }

  private certificateRequest(message: u8[], length: i32): i32 {
    if (this.requested) {
      return TLS_ALERT_UNEXPECTED_MESSAGE
    }
    tls12ReadCertificateRequest(this.view, message, TLS12_BODY, length)
    this.requested = true
    return this.view.alert
  }

  /** The server's Finished. The master secret has no use after it, whatever it says. */
  private finished(message: u8[], length: i32): i32 {
    const expected: u8[] | null = tls12VerifyData(this.hashLength, this.master, false, this.transcript.hash())
    exposeWith(this.master, TLS12_CLIENT_FROM, tlsZeroHeld)
    if (expected === null) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    const matches: boolean =
      length === TLS12_VERIFY_DATA_SIZE &&
      timingSafeEqualAt(message, TLS12_BODY, expected, TLS12_CLIENT_FROM, TLS12_VERIFY_DATA_SIZE)
    secureZero(expected)
    if (!matches) {
      return length === TLS12_VERIFY_DATA_SIZE ? TLS_ALERT_DECRYPT_ERROR : TLS_ALERT_DECODE_ERROR
    }
    this.step = TLS12_STEP_DONE
    return 0
  }

  /**
   * Checks the ServerKeyExchange signature under the leaf certificate's key,
   * which must be of the kind the suite names. It says nothing about the
   * certificate itself: `tlsClientChain` of `nish/net/tls/verify` does.
   *
   * @returns 0; `bad_certificate` for a chain with no leaf, a leaf that does not parse, or one whose key
   *   is not the suite's kind or is an RSA key under 2048 bits; `decrypt_error` for a signature that does
   *   not verify or whose scheme does not fit the key.
   */
  checkSignature(): i32 {
    if (toI32(this.certificates.length) < 1) {
      return TLS_ALERT_BAD_CERTIFICATE
    }
    const leaf: X509Certificate | null = x509ParseCertificate(this.certificates[0])
    if (leaf === null) {
      return TLS_ALERT_BAD_CERTIFICATE
    }
    if (suiteIsEcdsa(this.suite)) {
      if (leaf.keyType !== X509_KEY_P256) {
        return TLS_ALERT_BAD_CERTIFICATE
      }
      const rs: u8[] | null = x509DerSignatureRSWidth(this.signature, TLS12_P256_WIDTH)
      return this.scheme === TLS_SIGNATURE_ECDSA_SECP256R1_SHA256 &&
        rs !== null &&
        p256VerifySha256(leaf.publicKey, this.content, rs)
        ? 0
        : TLS_ALERT_DECRYPT_ERROR
    }
    if (leaf.keyType !== X509_KEY_RSA) {
      return TLS_ALERT_BAD_CERTIFICATE
    }
    const key: RsaPublicKey | null = rsaParsePublicKey(leaf.publicKey)
    if (key === null) {
      return TLS_ALERT_BAD_CERTIFICATE
    }
    return verifyRsaSignature(key, this.scheme, this.content, this.signature) ? 0 : TLS_ALERT_DECRYPT_ERROR
  }

  /**
   * Does the key exchange and derives the master secret, for the client's
   * cleartext messages. Call it once, after the server is authenticated.
   *
   * @param x25519Key The client's fresh x25519 private key; still the caller's to wipe.
   * @param p256Key The client's fresh P-256 private key; still the caller's to wipe.
   * @param out Set to the messages to send at the Initial level: an empty Certificate if the server asked
   *   for one, then ClientKeyExchange.
   * @returns 0, or the alert to send: `illegal_parameter` for a share that is no point or gives zero.
   */
  secondFlight(x25519Key: Secret<u8[]>, p256Key: Secret<u8[]>, out: u8[]): i32 {
    if (this.step !== TLS12_STEP_AUTH) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    const isX25519: boolean = this.group === TLS_GROUP_X25519
    const own: u8[] | null = isX25519 ? x25519Base(x25519Key) : p256PublicKey(p256Key)
    if (own === null) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    const shared: Secret<u8[]> | null = isX25519
      ? x25519(x25519Key, this.serverShare)
      : p256Ecdh(p256Key, this.serverShare)
    if (shared === null) {
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    if (isX25519 && expose(shared, tlsIsZeroSecret)) {
      wipe(shared)
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    const none: u8[] = []
    const certificateEnd: i32 = this.requested ? tls12WriteEmptyCertificate(none, TLS12_CLIENT_FROM) : 0
    const end: i32 = tls12WriteClientKeyExchange(none, certificateEnd, own)
    for (let k: i32 = 0; k < end; k++) {
      out.push(0)
    }
    if (this.requested) {
      tls12WriteEmptyCertificate(out, TLS12_CLIENT_FROM)
    }
    tls12WriteClientKeyExchange(out, certificateEnd, own)
    // The session hash covers everything up to and including ClientKeyExchange (RFC 7627 §3).
    const hashed: boolean = this.transcript.tryUpdate(out, TLS12_CLIENT_FROM, toI32(out.length))
    const master: Secret<u8[]> | null = tls12ExtendedMasterSecret(
      this.hashLength,
      shared,
      this.transcript.hash()
    )
    wipe(shared)
    if (master === null) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    exposeWith(master, this.master, tlsHeldCopyOver)
    wipe(master)
    this.step = TLS12_STEP_CLIENT_FINISHED
    return hashed ? 0 : TLS_ALERT_INTERNAL_ERROR
  }

  /**
   * Writes the client's Finished, which goes out under the keys `installKeys`
   * installs, right after the client's ChangeCipherSpec.
   *
   * @returns The 16-byte message, handshake header first; empty unless `secondFlight` has just answered 0.
   */
  clientFinished(): u8[] {
    const none: u8[] = []
    if (this.step !== TLS12_STEP_CLIENT_FINISHED) {
      return none
    }
    const verifyData: u8[] | null = tls12VerifyData(
      this.hashLength,
      this.master,
      true,
      this.transcript.hash()
    )
    if (verifyData === null) {
      return none
    }
    const out: u8[] = new Array<u8>(TLS12_BODY + TLS12_VERIFY_DATA_SIZE)
    tlsWriteFinished(out, TLS12_CLIENT_FROM, verifyData, TLS12_CLIENT_FROM, TLS12_VERIFY_DATA_SIZE)
    secureZero(verifyData)
    if (!this.transcript.tryUpdate(out, TLS12_CLIENT_FROM, toI32(out.length))) {
      return none
    }
    this.step = TLS12_STEP_SERVER_FINISHED
    return out
  }

  /**
   * Derives the traffic keys and installs them: the client's in `write`, the
   * server's in `read`. The caller seals with `write` from its Finished on and
   * opens with `read` from the server's ChangeCipherSpec on. The keys leave no
   * copy outside the two.
   *
   * @param write The protection of the records the client sends.
   * @param read The protection of the records the server sends.
   * @returns Whether both were installed; false, with neither usable, unless the handshake is between the
   *   client's Finished and the server's.
   */
  installKeys(write: Tls12RecordProtection, read: Tls12RecordProtection): boolean {
    if (this.step !== TLS12_STEP_SERVER_FINISHED) {
      return false
    }
    const keyLength: i32 = tls12SuiteKeyLength(this.suite)
    const ivLength: i32 = tls12SuiteIvLength(this.suite)
    const clientKey: u8[] = new Array<u8>(toU16(keyLength))
    const serverKey: u8[] = new Array<u8>(toU16(keyLength))
    const clientIv: u8[] = new Array<u8>(toU16(ivLength))
    const serverIv: u8[] = new Array<u8>(toU16(ivLength))
    const derived: boolean = tls12KeysInto(
      this.suite,
      this.master,
      this.clientRandom,
      this.serverRandom,
      clientKey,
      serverKey,
      clientIv,
      serverIv
    )
    const installed: boolean =
      derived &&
      write.install(this.suite, clientKey, clientIv) &&
      read.install(this.suite, serverKey, serverIv)
    secureZero(clientKey)
    secureZero(serverKey)
    secureZero(clientIv)
    secureZero(serverIv)
    if (!installed) {
      write.clear()
      read.clear()
    }
    return installed
  }

  /**
   * Whether the master secret is all zeros.
   *
   * @returns true before the secret is derived, and once it is wiped
   */
  masterIsWiped(): boolean {
    return expose(this.master, heldIsZero)
  }

  /** Zeroes the master secret; the handshake takes no message after it. A second call changes nothing. */
  wipe(): void {
    wipe(this.master)
    if (this.step !== TLS12_STEP_DONE) {
      this.step = TLS12_STEP_WIPED
    }
  }

  /** Hashes the message at the front of `message` into the transcript, header included. */
  private hashMessage(message: u8[], length: i32): i32 {
    // The length came from a three-byte field the caller has capped far below this.
    if (length < 0 || length > 16777215) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    return this.transcript.tryUpdate(message, TLS12_CLIENT_FROM, TLS12_BODY + length)
      ? 0
      : TLS_ALERT_INTERNAL_ERROR
  }
}

/** Whether every byte of `held` is zero, for `expose` to run on the master secret. */
const heldIsZero = (held: u8[]): boolean => {
  let any: u8 = 0
  for (const b of held) {
    any = any | b
  }
  return any === 0
}
