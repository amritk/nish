/**
 * `nish/net/tls/client` — the client side of a TLS 1.3 handshake (RFC 8446),
 * from its ClientHello to its Finished, carrier-agnostic and sans-IO: the
 * mirror of `nish/net/tls`'s `TlsServer`. A configuration can also allow
 * TLS 1.2, whose handshake `nish/net/tls/client12` runs.
 *
 *     import { TlsClient, TlsClientConfig } from "nish/net/tls/client";
 *
 *     const client = new TlsClient(new TlsClientConfig("example.com", ["h2"]), random, x25519Key, p256Key, mlkemSeed);
 *     client.start();
 *     // send client.takeOutput(TLS_LEVEL_INITIAL); hand the server's bytes to
 *     // client.receive(level, bytes, 0, n); install secrets as they are known;
 *     // at TLS_CLIENT_STATE_WAIT_AUTH check peerCertificates() and the
 *     // signature, then client.authenticate(ok) (or client.reject(alert)).
 *
 * It lives in a module of its own, beside `nish/net/tls` and not re-exported
 * by it, since Nish has no re-exports; the levels and `TLS_SECRET_*` indices
 * it shares with the server are `nish/net/tls`'s.
 *
 * **Carrier-agnostic.** As the server does, the client reads and writes
 * handshake *messages* tagged with their level — the ClientHello and the
 * ServerHello at Initial, the rest of the server's flight and the client's
 * Finished, with its Certificate and CertificateVerify before it when the
 * server asked for one, at Handshake — and its secrets are readable as they become known.
 * `nish/net/tls/record-client` puts it on a byte stream.
 *
 * **Sans-IO.** The client random, the x25519 and P-256 private keys and the
 * ML-KEM-768 key seed are constructor arguments. Nothing here reads a socket, a clock or the
 * random device.
 *
 * **Authentication is the caller's.** Once the server's CertificateVerify is
 * read, the client stops at `TLS_CLIENT_STATE_WAIT_AUTH` without looking at
 * the chain or the signature: `peerCertificates`, `verifyScheme`,
 * `verifyContent` and `verifySignature` hand them out, and only
 * `authenticate(true)` goes on to the server's Finished and writes the
 * client's. A caller that drives this class directly must make that call
 * itself, after checking the chain against its trust anchors and the
 * signature over `verifyContent()` under the leaf's key: nothing here does
 * either, and nothing proves the peer is who `serverName` says until then
 * (`docs/security/tls.md`, "The client").
 *
 * **TLS 1.2.** With `allowTls12` set the ClientHello also offers the TLS 1.2
 * profile of `docs/wp75-tls-client-reach.md`, and a server that picks it is
 * taken through the same states: its flight arrives at the Initial level and
 * ends at `TLS_CLIENT_STATE_WAIT_AUTH`, and only its Finished is at the
 * Handshake level, under keys `tls12` holds and not `secrets()`. The caller
 * still judges the chain; `authenticate(true)` itself checks the
 * ServerKeyExchange signature and the key kind the suite names. A
 * ServerHello with the downgrade sentinel (RFC 8446 §4.1.3) is refused
 * whether TLS 1.2 is allowed or not.
 *
 * **What is offered.** TLS 1.3, and nothing older unless `allowTls12` is set,
 * with a 32-byte `legacy_session_id` for middlebox compatibility (§D.4).
 *
 * The suites, groups and first key share are the configuration's: by default
 * the three suites this tree negotiates, the groups X25519MLKEM768, x25519 and
 * secp256r1 in that order, and a first share of X25519MLKEM768
 * (draft-ietf-tls-ecdhe-mlkem): an ML-KEM-768 encapsulation key then an x25519
 * key, 1216 bytes, whose shared secret is the ML-KEM secret then the x25519
 * one, 64 bytes. A HelloRetryRequest may pick either classical group instead.
 * `signature_algorithms` lists ECDSA P-256 and P-384 and RSA-PSS, and the
 * three PKCS#1 v1.5 schemes after them when `allowTls12` is set;
 * `server_name` is sent unless the name is an IP literal (RFC 6066 §3); ALPN
 * is the configuration's. One HelloRetryRequest is answered (§4.1.4);
 * resumption and 0-RTT are not here, and a NewSessionTicket is read and
 * dropped.
 *
 * **Client certificates.** Under TLS 1.3 a server's CertificateRequest (§4.3.2) is answered
 * with the configuration's chain and an `ecdsa_secp256r1_sha256`
 * CertificateVerify, and with an empty Certificate when there is no chain or
 * the server does not list that scheme (§4.4.2). Whether an empty answer is
 * enough is the server's choice, which reaches the client as an alert after
 * its own handshake is done. Under TLS 1.2 the answer is always an empty
 * Certificate, whatever chain is configured.
 *
 * **Refusals are alerts.** `receive`, `authenticate` and `reject` answer 0 or
 * a TLS alert description (`TLS_ALERT_*` in `nish/net/tls/codec`); after one
 * the client is in `TLS_CLIENT_STATE_FAILED`, every secret it held is wiped,
 * and it answers the same alert to every call. Nothing the peer sends can
 * make it panic.
 *
 * **Secrets.** The private keys and the ML-KEM seed are copied into `Secret`
 * fields and the caller's arrays zeroed; those of the groups the server did
 * not pick are wiped when it picks, and all once the exchange is done. The
 * ML-KEM decapsulation key lives only inside the exchange and is wiped there.
 * The ECDHE secret (the 64-byte hybrid secret under X25519MLKEM768) is a `Secret`
 * wiped on every path; the handshake, traffic and exporter secrets are the
 * fields of two `TlsSecretPool`s. `fail` and `wipe` zero them all. The key a
 * client certificate is signed with stays in the configuration's
 * `TlsClientCertificate`: it is borrowed for one signature, and its owner wipes it.
 *
 * The state is a class and a `switch`, with no closures. Written from RFC
 * 8446, RFC 7301 and RFC 6066, not ported from another implementation.
 */
import { Secret, expose, exposeWith, secret, wipe } from "nish:secret"
import { SHA256_SIZE } from "nish/crypto/sha256"
import { SHA384_SIZE } from "nish/crypto/sha512"
import { timingSafeEqualAt } from "nish/crypto/ct"
import { X25519_SIZE, x25519, x25519Base } from "nish/crypto/x25519"
import { P256_SCALAR_SIZE, p256Ecdh, p256PublicKey } from "nish/crypto/p256"
import {
  MLKEM768_CT_SIZE,
  MLKEM768_EK_SIZE,
  MLKEM768_SEED_SIZE,
  mlkem768Decaps,
  mlkem768DecapsulationKey,
  mlkem768EncapsulationKey,
} from "nish/crypto/mlkem"
import { Tls12ClientHandshake, tls12OfferedSuites } from "nish/net/tls/client12"
import {
  TLS_ALERT_BAD_CERTIFICATE,
  TLS_ALERT_DECODE_ERROR,
  TLS_ALERT_DECRYPT_ERROR,
  TLS_ALERT_ILLEGAL_PARAMETER,
  TLS_ALERT_INTERNAL_ERROR,
  TLS_ALERT_MISSING_EXTENSION,
  TLS_ALERT_PROTOCOL_VERSION,
  TLS_ALERT_UNEXPECTED_MESSAGE,
  TLS_ALERT_UNSUPPORTED_EXTENSION,
  TLS_GROUP_SECP256R1,
  TLS_GROUP_X25519,
  TLS_GROUP_X25519MLKEM768,
  TLS_HANDSHAKE_CERTIFICATE,
  TLS_HANDSHAKE_CERTIFICATE_REQUEST,
  TLS_HANDSHAKE_CERTIFICATE_VERIFY,
  TLS_HANDSHAKE_ENCRYPTED_EXTENSIONS,
  TLS_HANDSHAKE_FINISHED,
  TLS_HANDSHAKE_NEW_SESSION_TICKET,
  TLS_HANDSHAKE_SERVER_HELLO,
  TLS_HANDSHAKE_SERVER_HELLO_DONE,
  TLS_LEGACY_VERSION,
  TLS_P256_SHARE_SIZE,
  TLS_RANDOM_SIZE,
  TLS_SIGNATURE_ECDSA_SECP256R1_SHA256,
  TLS_VERSION_13,
  TLS_X25519_SHARE_SIZE,
  TLS_X25519MLKEM768_CLIENT_SHARE_SIZE,
  TLS_X25519MLKEM768_SERVER_SHARE_SIZE,
  TlsServerFlightView,
  tls12WriteClientHello,
  tlsCertificateVerifyContent,
  tlsClientCertificateVerifyContent,
  tlsClientOffersScheme,
  tlsCopyCertificates,
  tlsReadCertificate,
  tlsReadCertificateRequest,
  tlsReadCertificateVerify,
  tlsReadEncryptedExtensions,
  tlsReadNewSessionTicket,
  tlsReadServerHello,
  tlsServerHelloDowngrade,
  tlsCopyWindow,
  tlsWindowString,
  tlsWriteCertificateVerify,
  tlsWriteCertificate,
  tlsWriteFinished,
} from "nish/net/tls/codec"
import {
  TLS_AES_128_GCM_SHA256,
  TLS_AES_256_GCM_SHA384,
  TLS_CHACHA20_POLY1305_SHA256,
  TlsTranscript,
  tlsDeriveSecretHeld,
  tlsEarlySecret,
  tlsFinishedVerifyDataHeld,
  tlsHandshakeSecretHeld,
  tlsMasterSecretHeld,
  tlsSuiteHashLength,
} from "nish/net/tls/schedule"
import {
  TLS_LEVEL_APPLICATION,
  TLS_LEVEL_HANDSHAKE,
  TLS_LEVEL_INITIAL,
  TLS_MAX_HANDSHAKE_MESSAGE,
  TLS_SECRET_CLIENT_APPLICATION,
  TLS_SECRET_CLIENT_HANDSHAKE,
  TLS_SECRET_EXPORTER,
  TLS_SECRET_HANDSHAKE,
  TLS_SECRET_SERVER_APPLICATION,
  TLS_SECRET_SERVER_HANDSHAKE,
  TlsSecretPool,
  tlsHeldClone,
  tlsHeldCopyIn,
  tlsIsZeroSecret,
  tlsSignEcdsaP256,
  tlsZeroHeld,
} from "nish/net/tls"

/** Built; `start` has not written the ClientHello yet. */
export const TLS_CLIENT_STATE_START: i32 = 0
/** The ClientHello is out; a ServerHello or HelloRetryRequest comes next, at the Initial level. */
export const TLS_CLIENT_STATE_WAIT_SERVER_HELLO: i32 = 1
/** The handshake secrets are known; EncryptedExtensions comes next, at the Handshake level. */
export const TLS_CLIENT_STATE_WAIT_ENCRYPTED_EXTENSIONS: i32 = 2
/**
 * EncryptedExtensions is read; the server's Certificate comes next, at the Handshake level, with at
 * most one CertificateRequest before it.
 */
export const TLS_CLIENT_STATE_WAIT_CERTIFICATE: i32 = 3
/** The server's chain is read; its CertificateVerify comes next, at the Handshake level. */
export const TLS_CLIENT_STATE_WAIT_CERTIFICATE_VERIFY: i32 = 4
/**
 * The server's chain and signature are read and wait for the caller's
 * verdict: `authenticate` or `reject`. Bytes that arrive meanwhile are held,
 * not read.
 */
export const TLS_CLIENT_STATE_WAIT_AUTH: i32 = 5
/** The caller accepted the server; its Finished comes next. */
export const TLS_CLIENT_STATE_WAIT_FINISHED: i32 = 6
/** Both Finished are done and the application secrets known. */
export const TLS_CLIENT_STATE_CONNECTED: i32 = 7
/** The handshake failed or was wiped: every secret is zeroed, and `alert` says why. No state follows it. */
export const TLS_CLIENT_STATE_FAILED: i32 = 8

/** A typed zero for the offsets below: a bare literal is an `f64` under `--number-mode f64`. */
const TLS_CLIENT_FROM: i32 = 0

/** The legacy_session_id the client sends (§4.1.2, §D.4): 32 bytes, so that middleboxes see a resumption. */
const TLS_CLIENT_SESSION_ID_SIZE: i32 = 32

/** Bytes of the X25519MLKEM768 shared secret: ML-KEM's 32, then x25519's 32. */
const TLS_CLIENT_HYBRID_SECRET_SIZE: i32 = 64

/** The client's longest Finished: its header (4) and a SHA-384 verify_data. */
const TLS_CLIENT_FINISHED_MAX: i32 = 4 + SHA384_SIZE

/** The longest CertificateVerify the client writes: its header (4), scheme (2), length (2) and a P-256 signature's DER (72). */
const TLS_CLIENT_CERTIFICATE_VERIFY_MAX: i32 = 80

/** The longest `server_name` a ClientHello carries: a DNS name's 253 characters, under the extension's own bound. */
const TLS_CLIENT_SERVER_NAME_MAX: i32 = 253

/** How many bytes `key` holds, for `expose` to run on it. */
const keyLength = (key: u8[]): i32 => toI32(key.length)

/**
 * The certificate a client proves itself with: its chain and the P-256 key
 * of the leaf. `nish/net/tls/client-auth` reads one from PEM. It holds a
 * copy of the key, so one certificate serves any number of connections; its
 * owner calls `wipe` after the last.
 */
export class TlsClientCertificate {
  /** The DER certificates, leaf first, as they are sent; kept, not copied. */
  chain: u8[][]
  /** The leaf's P-256 private key, 32 bytes big-endian. */
  readonly key: Secret<u8[]>

  /**
   * A certificate to send. Nothing is checked here: `sendable` says whether
   * `TlsClient` takes it, and a key that is not the leaf's is left for the
   * server to refuse.
   *
   * @param chain The DER certificates, leaf first.
   * @param key The leaf's P-256 private key; copied, so the caller still wipes its own.
   */
  constructor(chain: u8[][], key: Secret<u8[]>) {
    this.chain = chain
    this.key = secret(expose(key, tlsHeldClone))
  }

  /**
   * Whether a client can send it, which `TlsClient` requires of its
   * configuration.
   *
   * @returns False when the chain is empty or has an empty certificate, when its Certificate message
   *   would be longer than the 65,536 bytes a handshake message holds here, or when the key is not 32 bytes.
   */
  sendable(): boolean {
    for (const certificate of this.chain) {
      if (toI32(certificate.length) === 0) {
        return false
      }
    }
    const none: u8[] = []
    const end: i32 = tlsWriteCertificate(none, TLS_CLIENT_FROM, this.chain)
    return (
      toI32(this.chain.length) > 0 &&
      end > 0 &&
      end <= TLS_MAX_HANDSHAKE_MESSAGE + 4 &&
      expose(this.key, keyLength) === P256_SCALAR_SIZE
    )
  }

  /** Zeroes the key. A handshake that has yet to sign with it then fails. */
  wipe(): void {
    wipe(this.key)
  }
}

/**
 * What a client is configured with, the same for every connection. The
 * constructor fills in the defaults; a caller may narrow `suites` or `groups`
 * or change `shareGroup` before handing it to a `TlsClient`, which checks it.
 */
export class TlsClientConfig {
  /** The host the client means to reach: sent as `server_name` unless it is an IP literal, and the name the caller authenticates. */
  serverName: string
  /** The ALPN protocols offered, most preferred first; empty sends no ALPN. Each is 1 to 255 bytes. */
  alpn: string[]
  /** The cipher suites offered, most preferred first: a non-empty subset of the three this tree negotiates. */
  suites: i32[]
  /** The groups offered in `supported_groups`, most preferred first: a non-empty subset of X25519MLKEM768, x25519 and secp256r1. */
  groups: i32[]
  /**
   * What a server that asks for a client certificate is answered with; `null`,
   * the default, sends an empty Certificate, as TLS 1.2 always does. It is borrowed: a `TlsClient`
   * never wipes it, so its owner does, once no handshake under this
   * configuration is running.
   */
  clientCertificate: TlsClientCertificate | null
  /** The group of the one key share the first ClientHello carries; one of `groups`. */
  shareGroup: i32
  /**
   * Whether a server may pick TLS 1.2; false by default. When true the
   * ClientHello also offers TLS 1.2 with six ECDHE suites, and `groups` must
   * hold x25519 or secp256r1, the groups that version uses. The first suite
   * list, `suites`, stays TLS 1.3's alone.
   */
  allowTls12: boolean

  /**
   * A configuration for `serverName` offering `alpn`, with every suite this tree negotiates, the groups
   * X25519MLKEM768, x25519 and secp256r1, an X25519MLKEM768 share, no client certificate and TLS 1.3 only. Nothing is checked here: `TlsClient`'s constructor checks the whole configuration.
   *
   * @param serverName The host to reach: at most 253 ASCII bytes, sent as `server_name` unless it is an
   *   IP literal, and the name the caller authenticates the certificate against.
   * @param alpn The ALPN protocols to offer, most preferred first, each 1 to 255 ASCII bytes; empty sends
   *   no ALPN. The array is kept, not copied.
   */
  constructor(serverName: string, alpn: string[]) {
    this.serverName = serverName
    this.alpn = alpn
    this.suites = [TLS_AES_128_GCM_SHA256, TLS_AES_256_GCM_SHA384, TLS_CHACHA20_POLY1305_SHA256]
    this.groups = [TLS_GROUP_X25519MLKEM768, TLS_GROUP_X25519, TLS_GROUP_SECP256R1]
    this.shareGroup = TLS_GROUP_X25519MLKEM768
    this.clientCertificate = null
    this.allowTls12 = false
  }
}

/** Whether `suite` is one this tree negotiates. */
const tlsClientKnowsSuite = (suite: i32): boolean => tlsSuiteHashLength(suite) !== 0

/** Whether `group` is one the client can send a share for. */
const tlsClientKnowsGroup = (group: i32): boolean =>
  group === TLS_GROUP_X25519MLKEM768 || group === TLS_GROUP_X25519 || group === TLS_GROUP_SECP256R1

/**
 * Copies an exposed x25519 shared secret into the second half of the
 * hybrid secret's bytes, for `exposeWith` to run on the hybrid secret.
 */
const tlsClientHeldCopyInSecondHalf = (held: u8[], from: u8[]): i32 => {
  for (let k: i32 = 0; k < X25519_SIZE && k < toI32(from.length); k++) {
    const i: i32 = k + X25519_SIZE
    if (i < toI32(held.length)) {
      held[i] = from[k]
    }
  }
  return 0
}

/**
 * Copies an exposed x25519 shared secret after the ML-KEM secret in the
 * hybrid secret (draft-ietf-tls-ecdhe-mlkem §3), for `exposeWith` to run on
 * the x25519 secret with the hybrid one as its argument.
 */
const tlsClientAppendX25519 = (from: u8[], to: Secret<u8[]>): i32 =>
  exposeWith(to, from, tlsClientHeldCopyInSecondHalf)

/**
 * Copies an exposed ML-KEM shared secret over the first 32 bytes of the
 * hybrid secret, for `exposeWith` to run on the ML-KEM secret.
 */
const tlsClientPrependMlkem = (from: u8[], to: Secret<u8[]>): i32 => exposeWith(to, from, tlsHeldCopyIn)

/**
 * Whether `name` is an IP literal, which RFC 6066 §3 keeps out of
 * `server_name`: dotted decimal (digits and dots only), or anything with a
 * colon, which no DNS name has.
 *
 * @param name A host name as the caller gave it, such as `TlsClientConfig.serverName`.
 * @returns True when `name` is non-empty and all digits and dots, or holds a colon anywhere; such a
 *   name is not sent as `server_name`.
 */
export const tlsClientIsIpLiteral = (name: string): boolean => {
  let digits: boolean = true
  for (let k: i32 = 0; k < toI32(name.length); k++) {
    const c: i32 = toI32(name.charCodeAt(k))
    if (c === 58) {
      return true
    }
    if (c !== 46 && (c < 48 || c > 57)) {
      digits = false
    }
  }
  return digits && toI32(name.length) > 0
}

/**
 * The ClientHello's bytes before its extensions, less the session id and
 * suites: the message header (4), version (2), random (32), the session id's
 * length (1), the suites' length (2), compression (2) and the extensions'
 * own length (2).
 */
const TLS_CLIENT_HELLO_FIXED: i32 = 45

/** Whether every character of `text` is ASCII, so it goes on the wire a byte each as it is. */
const tlsClientIsAscii = (text: string): boolean => {
  for (let k: i32 = 0; k < toI32(text.length); k++) {
    if (toI32(text.charCodeAt(k)) > 127) {
      return false
    }
  }
  return true
}

/**
 * Whether `config` can be offered: suites and groups non-empty and known, the
 * share's group among the groups, a group TLS 1.2 can use if that version is
 * allowed, every ALPN protocol 1 to 255 bytes, a
 * server name of at most 253 bytes, and a client certificate that can be sent.
 */
const tlsClientConfigFits = (config: TlsClientConfig): boolean => {
  if (toI32(config.suites.length) === 0 || toI32(config.groups.length) === 0) {
    return false
  }
  for (const suite of config.suites) {
    if (!tlsClientKnowsSuite(suite)) {
      return false
    }
  }
  for (const group of config.groups) {
    if (!tlsClientKnowsGroup(group)) {
      return false
    }
  }
  if (config.groups.indexOf(config.shareGroup) < 0) {
    return false
  }
  if (
    config.allowTls12 &&
    config.groups.indexOf(TLS_GROUP_X25519) < 0 &&
    config.groups.indexOf(TLS_GROUP_SECP256R1) < 0
  ) {
    return false
  }
  for (const protocol of config.alpn) {
    if (toI32(protocol.length) < 1 || toI32(protocol.length) > 255 || !tlsClientIsAscii(protocol)) {
      return false
    }
  }
  const own: TlsClientCertificate | null = config.clientCertificate
  return (
    toI32(config.serverName.length) <= TLS_CLIENT_SERVER_NAME_MAX &&
    tlsClientIsAscii(config.serverName) &&
    (own === null || own.sendable())
  )
}

/** `old` when it holds `need` bytes; otherwise a fresh array of `need` bytes that starts with `old`'s first `held` and is zero after. */
const grow = (old: u8[], held: i32, need: i32): u8[] => {
  if (need <= toI32(old.length)) {
    return old
  }
  const grown: u8[] = []
  for (let k: i32 = 0; k < need; k++) {
    grown.push(k < held && k < toI32(old.length) ? old[k] : 0)
  }
  return grown
}

/**
 * The client side of one TLS 1.3 handshake, sans-IO: it takes the server's handshake messages through
 * `receive`, writes its own for `takeOutput`, and derives each secret into `secrets()` as it becomes
 * known. It never judges the server's certificate itself: at `TLS_CLIENT_STATE_WAIT_AUTH` it waits for
 * the caller's `authenticate` or `reject`. One instance serves one connection; once it fails or is
 * wiped it stays failed.
 */
export class TlsClient {
  /** @internal Read by `net/tls/verify.ts`. */
  config: TlsClientConfig
  private clientRandom: u8[]
  /** The x25519 private key, copied in by the constructor; wiped once the server picks a group, unless it picked x25519, then once the exchange is done. */
  private readonly x25519Key: Secret<u8[]>
  /** The P-256 private key, held the same way. */
  private readonly p256Key: Secret<u8[]>
  /** The ML-KEM-768 key seed d || z, held the same way; wiped once the server picks a group other than X25519MLKEM768. */
  private readonly mlkemSeed: Secret<u8[]>
  /** The legacy_session_id sent, which the ServerHello must echo. */
  sessionId: u8[]
  private transcript: TlsTranscript
  /**
   * The first ClientHello, kept plain until the ServerHello names the hash:
   * the transcript feeds one hash only, so it starts from this copy.
   */
  private firstHello: u8[]
  /** The bytes received at the current level and not yet read: `input[0 .. inputLength)`, whole messages and the start of the next. */
  private input: u8[]
  /**
   * What the client has written at the Initial level and not handed on.
   *
   * @internal Read by `net/tls/record-client.ts`.
   */
  outputInitial: u8[]
  /**
   * What the client has written at the Handshake level and not handed on: its Finished, after any Certificate and CertificateVerify.
   *
   * @internal Read by `net/tls/record-client.ts`.
   */
  outputHandshake: u8[]
  private secrets256: TlsSecretPool
  private secrets384: TlsSecretPool
  /** The server message last read, as windows into `input`. */
  private view: TlsServerFlightView
  /** The HelloRetryRequest's cookie, echoed in the second ClientHello; empty if it sent none. */
  private cookie: u8[]
  /** The server's DER certificates, leaf first, once its Certificate is read. */
  private certificates: u8[][]
  /** What the server's CertificateVerify signs (§4.4.3), once its Certificate is read. */
  private content: u8[]
  /** The CertificateVerify signature, as it came on the wire. */
  private signature: u8[]
  /** A transcript hash on its way into the schedule: HashLen bytes of it. */
  private hashes: u8[]
  /** The ALPN protocol the server chose, one of the configuration's, or empty. */
  alpnChosen: string = ""
  /** Which of the negotiated pool's secrets are known: bit `1 << TLS_SECRET_*` for each, as `TlsServer.held`. */
  private held: i32 = 0
  /** Where the handshake is: one of the `TLS_CLIENT_STATE_*` values, `TLS_CLIENT_STATE_CONNECTED` once it has finished and `TLS_CLIENT_STATE_FAILED` once `alert` is set. */
  state: i32 = 0
  /** The alert the client failed with, or 0. */
  alert: i32 = 0
  /** The negotiated cipher suite, or 0 before the ServerHello (or HelloRetryRequest) is read. */
  suite: i32 = 0
  /** @internal Read by `net/tls/record-client.ts`. */
  hashLength: i32 = 0
  /** The group of the key share the last ClientHello carried. */
  shareGroup: i32 = 0
  /** The CertificateVerify scheme. */
  scheme: i32 = 0
  /** @internal Read by `net/tls/record-client.ts`. */
  inputLength: i32 = 0
  /** @internal Read by `net/tls/record-client.ts`. */
  outputInitialLength: i32 = 0
  /** @internal Read by `net/tls/record-client.ts`. */
  outputHandshakeLength: i32 = 0
  /** Whether a HelloRetryRequest was read, so a second is fatal. */
  retried: boolean = false
  /** Whether `server_name` was sent, so that only then may the server acknowledge it. */
  sentServerName: boolean = false
  /** Whether the server sent a CertificateRequest, so the client answers with a Certificate and refuses a second. */
  private requested: boolean = false
  /** Whether that request lists `ecdsa_secp256r1_sha256`. */
  private requestAcceptsP256: boolean = false
  /**
   * The TLS 1.2 handshake, once a ServerHello has picked that version; `null` under TLS 1.3.
   *
   * @internal Read by `net/tls/record-client.ts`.
   */
  tls12: Tls12ClientHandshake | null = null

  /**
   * A client for one connection under `config`, with the 32-byte client
   * random, the 32-byte x25519 and P-256 private keys and the 64-byte
   * ML-KEM-768 seed drawn for it; the keys and the seed are copied in and the
   * caller's arrays zeroed. A random, key or seed of another length, or a configuration it cannot offer, leaves the client
   * failed with `internal_error` before it writes anything.
   *
   * @param config What to offer; kept, not copied, so it must not change while the handshake runs.
   * @param clientRandom 32 fresh random bytes for the ClientHello's random; copied, so the array is the
   *   caller's again.
   * @param x25519Private 32 fresh random bytes for the x25519 key share; copied into the client's own
   *   `Secret`, and this array zeroed whatever its length.
   * @param p256Private 32 fresh random bytes for a P-256 key share, used only if the share or a
   *   HelloRetryRequest names secp256r1; copied and zeroed the same way.
   * @param mlkemSeed 64 fresh random bytes, d || z (FIPS 203 §7.1), for the ML-KEM-768 half of an
   *   X25519MLKEM768 share, used only if the share or a HelloRetryRequest names that group; copied and
   *   zeroed the same way.
   */
  constructor(
    config: TlsClientConfig,
    clientRandom: u8[],
    x25519Private: u8[],
    p256Private: u8[],
    mlkemSeed: u8[]
  ) {
    const x25519Length: i32 = toI32(x25519Private.length)
    const p256Length: i32 = toI32(p256Private.length)
    const seedLength: i32 = toI32(mlkemSeed.length)
    this.config = config
    this.clientRandom =
      toI32(clientRandom.length) === TLS_RANDOM_SIZE
        ? tlsCopyWindow(clientRandom, TLS_CLIENT_FROM, TLS_RANDOM_SIZE)
        : []
    this.x25519Key = secret(new Array<u8>(X25519_SIZE))
    this.p256Key = secret(new Array<u8>(P256_SCALAR_SIZE))
    exposeWith(this.x25519Key, x25519Private, tlsHeldCopyIn)
    this.mlkemSeed = secret(new Array<u8>(MLKEM768_SEED_SIZE))
    exposeWith(this.p256Key, p256Private, tlsHeldCopyIn)
    exposeWith(this.mlkemSeed, mlkemSeed, tlsHeldCopyIn)
    secureZero(x25519Private)
    secureZero(p256Private)
    secureZero(mlkemSeed)
    // Public, and derived from the public random, so it gives nothing away;
    // its only job is to make the hello look like a resumption (§D.4).
    this.sessionId = tlsCopyWindow(this.clientRandom, TLS_CLIENT_FROM, TLS_CLIENT_SESSION_ID_SIZE)
    this.transcript = new TlsTranscript(0)
    this.firstHello = []
    this.input = new Array<u8>(1024)
    this.outputInitial = []
    this.outputHandshake = new Array<u8>(TLS_CLIENT_FINISHED_MAX)
    this.secrets256 = new TlsSecretPool(SHA256_SIZE)
    this.secrets384 = new TlsSecretPool(SHA384_SIZE)
    this.view = new TlsServerFlightView()
    this.cookie = []
    this.certificates = []
    this.content = []
    this.signature = []
    this.hashes = new Array<u8>(SHA384_SIZE)
    this.shareGroup = config.shareGroup
    if (
      toI32(this.clientRandom.length) !== TLS_RANDOM_SIZE ||
      x25519Length !== X25519_SIZE ||
      p256Length !== P256_SCALAR_SIZE ||
      seedLength !== MLKEM768_SEED_SIZE ||
      !tlsClientConfigFits(config)
    ) {
      this.fail(TLS_ALERT_INTERNAL_ERROR)
    }
  }

  /**
   * Writes the first ClientHello at the Initial level. Answers 0, or the alert the client failed with;
   * a second call is `internal_error`.
   *
   * @returns 0 once the ClientHello waits in `takeOutput(TLS_LEVEL_INITIAL)`, or the TLS alert code
   *   (1 to 255) the client failed with.
   */
  start(): i32 {
    if (this.state === TLS_CLIENT_STATE_FAILED) {
      return this.alert
    }
    if (this.state !== TLS_CLIENT_STATE_START) {
      return this.fail(TLS_ALERT_INTERNAL_ERROR)
    }
    const at: i32 = this.outputInitialLength
    const end: i32 = this.writeHello()
    // writeHello ends a hello at or below 2^30 - 1 and after `at`, so these never fail.
    if (at < 0 || at > 1073741823 || end < 0 || end > 1073741823) {
      return this.fail(TLS_ALERT_INTERNAL_ERROR)
    }
    this.firstHello = tlsCopyWindow(this.outputInitial, at, end - at)
    this.state = TLS_CLIENT_STATE_WAIT_SERVER_HELLO
    return 0
  }

  /**
   * Writes a ClientHello with a share of `shareGroup` and the cookie, if any,
   * after what the Initial output holds, and answers where it ends; -1 when
   * the key for the share gives no public key, or when the extensions would
   * pass the 65,535 bytes their length can say (a HelloRetryRequest's cookie
   * near that size).
   */
  private writeHello(): i32 {
    let share: u8[] | null = null
    if (this.shareGroup === TLS_GROUP_X25519MLKEM768) {
      share = this.hybridShare()
    } else if (this.shareGroup === TLS_GROUP_X25519) {
      share = x25519Base(this.x25519Key)
    } else {
      share = p256PublicKey(this.p256Key)
    }
    if (share === null) {
      return -1
    }
    const serverName: string = tlsClientIsIpLiteral(this.config.serverName) ? "" : this.config.serverName
    this.sentServerName = toI32(serverName.length) > 0
    const suites12: i32[] = this.config.allowTls12 ? tls12OfferedSuites() : []
    const none: u8[] = []
    const at: i32 = this.outputInitialLength
    const length: i32 = tls12WriteClientHello(
      none,
      TLS_CLIENT_FROM,
      this.clientRandom,
      this.sessionId,
      this.config.suites,
      this.config.groups,
      this.shareGroup,
      share,
      serverName,
      this.config.alpn,
      this.cookie,
      suites12
    )
    // The writer answers -1 past 2^30 - 1, and the Initial output never grows past it.
    if (length < 0 || length > 1073741823 || at < 0 || at > 1073741823) {
      return -1
    }
    const before: i64 =
      toI64(TLS_CLIENT_HELLO_FIXED) +
      toI64(toI32(this.sessionId.length)) +
      toI64(2) * toI64(toI32(this.config.suites.length)) +
      toI64(2) * toI64(toI32(suites12.length))
    if (toI64(length) - before > toI64(65535)) {
      return -1
    }
    this.reserveOutput(at + length)
    const end: i32 = tls12WriteClientHello(
      this.outputInitial,
      at,
      this.clientRandom,
      this.sessionId,
      this.config.suites,
      this.config.groups,
      this.shareGroup,
      share,
      serverName,
      this.config.alpn,
      this.cookie,
      suites12
    )
    if (end < 0 || !this.sent(TLS_LEVEL_INITIAL, at, end)) {
      return -1
    }
    return end
  }

  /**
   * The client's X25519MLKEM768 share (draft-ietf-tls-ecdhe-mlkem §3): the
   * ML-KEM-768 encapsulation key of the seed, then the x25519 public key,
   * 1216 bytes; null when either key gives none.
   */
  private hybridShare(): u8[] | null {
    const ek: u8[] | null = mlkem768EncapsulationKey(this.mlkemSeed)
    const point: u8[] | null = x25519Base(this.x25519Key)
    if (ek === null || point === null) {
      return null
    }
    const share: u8[] = new Array<u8>(TLS_X25519MLKEM768_CLIENT_SHARE_SIZE)
    const key: u8[] = ek
    const pub: u8[] = point
    for (let k: i32 = 0; k < toI32(key.length) && k < toI32(share.length); k++) {
      share[k] = key[k]
    }
    for (let j: i32 = 0; j < X25519_SIZE && j < toI32(pub.length); j++) {
      const k: i32 = j + MLKEM768_EK_SIZE
      if (k < toI32(share.length)) {
        share[k] = pub[j]
      }
    }
    return share
  }

  /** Fails the handshake with `alert` and answers it, wiping every secret the client holds. */
  private fail(alert: i32): i32 {
    this.wipe()
    this.state = TLS_CLIENT_STATE_FAILED
    this.alert = alert
    return alert
  }

  /**
   * The pool of the negotiated hash: SHA-384's for a SHA-384 suite, SHA-256's otherwise.
   *
   * @returns The client's own pool, one named field per secret; only the secrets the handshake has
   *   reached hold a value. It is the client's own, not a copy, and `wipe` zeroes it.
   */
  secrets(): TlsSecretPool {
    return this.hashLength === SHA384_SIZE ? this.secrets384 : this.secrets256
  }

  /** Whether the handshake has derived secret `index` (`TLS_SECRET_*`). */
  private known(index: i32): boolean {
    return index >= 0 && index < 31 && (this.held & (1 << index)) !== 0
  }

  /**
   * Whether the secret the client *reads* `level` under — the server's, `serverHandshake` or `serverApplication` — is known yet.
   *
   * @internal Read by `net/tls/record-client.ts`.
   */
  readKnown(level: i32): boolean {
    if (level === TLS_LEVEL_HANDSHAKE) {
      return this.known(TLS_SECRET_SERVER_HANDSHAKE)
    }
    return level === TLS_LEVEL_APPLICATION && this.known(TLS_SECRET_SERVER_APPLICATION)
  }

  /**
   * Whether the secret the client *writes* `level` under — `clientHandshake` or `clientApplication` — is known yet.
   *
   * @internal Read by `net/tls/record-client.ts`.
   */
  writeKnown(level: i32): boolean {
    if (level === TLS_LEVEL_HANDSHAKE) {
      return this.known(TLS_SECRET_CLIENT_HANDSHAKE)
    }
    return level === TLS_LEVEL_APPLICATION && this.known(TLS_SECRET_CLIENT_APPLICATION)
  }

  /**
   * Zeroes secret `index` of `secrets()` once a carrier has taken what it needs from it; it stays known.
   *
   * @internal Read by `net/tls/record-client.ts`.
   */
  wipeSecret(index: i32): void {
    this.secrets().zero(index)
  }

  /**
   * Wipes every secret the client holds, the private keys, the ML-KEM seed and both pools,
   * and fails it: a wiped client has nothing left to go on with. `fail`
   * calls it, and the carriers when a connection ends; wiped without a
   * failure, it answers `internal_error` from then on.
   */
  wipe(): void {
    wipe(this.x25519Key)
    wipe(this.p256Key)
    wipe(this.mlkemSeed)
    this.secrets256.wipe()
    this.secrets384.wipe()
    const tls12: Tls12ClientHandshake | null = this.tls12
    if (tls12 !== null) {
      tls12.wipe()
    }
    this.state = TLS_CLIENT_STATE_FAILED
    if (this.alert === 0) {
      this.alert = TLS_ALERT_INTERNAL_ERROR
    }
  }

  /** The level the server's next bytes must arrive at, or -1 when the state expects none. */
  private expectedLevel(): i32 {
    if (this.tls12 !== null) {
      return this.expectedLevel12()
    }
    switch (this.state) {
      case TLS_CLIENT_STATE_WAIT_SERVER_HELLO:
        return TLS_LEVEL_INITIAL
      case TLS_CLIENT_STATE_WAIT_ENCRYPTED_EXTENSIONS:
      case TLS_CLIENT_STATE_WAIT_CERTIFICATE:
      case TLS_CLIENT_STATE_WAIT_CERTIFICATE_VERIFY:
      case TLS_CLIENT_STATE_WAIT_AUTH:
      case TLS_CLIENT_STATE_WAIT_FINISHED:
        return TLS_LEVEL_HANDSHAKE
      case TLS_CLIENT_STATE_CONNECTED:
        return TLS_LEVEL_APPLICATION
      default:
        return -1
    }
  }

  /**
   * `expectedLevel` under TLS 1.2: the server's flight is in the clear, and
   * only its Finished is under the handshake's keys. Nothing may follow the
   * ServerHelloDone before the client has answered it.
   */
  private expectedLevel12(): i32 {
    switch (this.state) {
      case TLS_CLIENT_STATE_WAIT_CERTIFICATE:
        return TLS_LEVEL_INITIAL
      case TLS_CLIENT_STATE_WAIT_FINISHED:
        return TLS_LEVEL_HANDSHAKE
      case TLS_CLIENT_STATE_CONNECTED:
        return TLS_LEVEL_APPLICATION
      default:
        return -1
    }
  }

  /** Makes `input` hold at least `need` bytes, keeping the ones it holds; it doubles, and never grows past one largest message. */
  private reserveInput(need: i32): void {
    const capacity: i32 = toI32(this.input.length)
    if (need <= capacity) {
      return
    }
    // `most` is 65,540, so the doubling stops long before it could overflow.
    const most: i32 = TLS_MAX_HANDSHAKE_MESSAGE + 4
    let size: i32 = capacity < 1 ? 1 : capacity
    while (size < need && size < most && size >= 1 && size <= 1073741823) {
      size = size * 2
    }
    const target: i32 = size > most ? most : size
    const old: u8[] = this.input
    const held: i32 = this.inputLength
    const grown: u8[] = []
    for (let k: i32 = 0; k < target; k++) {
      grown.push(k < held && k < toI32(old.length) ? old[k] : 0)
    }
    this.input = grown
  }

  /** Makes the Initial output hold at least `need` bytes, keeping the ones it holds. */
  private reserveOutput(need: i32): void {
    this.outputInitial = grow(this.outputInitial, this.outputInitialLength, need)
  }

  /** Makes the Handshake output hold at least `need` bytes, keeping the ones it holds. */
  private reserveHandshake(need: i32): void {
    this.outputHandshake = grow(this.outputHandshake, this.outputHandshakeLength, need)
  }

  /**
   * Takes the handshake bytes `data[off .. off + len)` the server sent at
   * `level`, a whole message, part of one or several, and reads every
   * message they complete. Answers 0, or the alert the client fails with.
   *
   * A level other than the one the state expects is `unexpected_message`, as
   * is a byte left over once a message ends the server's flight at its level
   * (a ServerHello, a HelloRetryRequest or a Finished): RFC 8446 §5.1 forbids
   * a message to straddle a key change. A window outside `data` is
   * `internal_error`. At `TLS_CLIENT_STATE_WAIT_AUTH` the bytes are held
   * until `authenticate`. Once connected, the Application level takes
   * NewSessionTickets, which are checked and dropped; anything else there is
   * `unexpected_message`, KeyUpdate being the record layer's.
   *
   * Under TLS 1.2 the flight that ends at the Initial level ends with the
   * ServerHelloDone, not the ServerHello, and nothing is held at
   * `TLS_CLIENT_STATE_WAIT_AUTH`: a byte there is `unexpected_message`. Once
   * connected, a HelloRequest is ignored and any other message is
   * `unexpected_message`, so a connection has one handshake.
   *
   * @param level The level the bytes arrived at: `TLS_LEVEL_INITIAL`, `TLS_LEVEL_HANDSHAKE` or
   *   `TLS_LEVEL_APPLICATION`, from `nish/net/tls`.
   * @param data The buffer holding the server's handshake bytes; they are copied, not kept.
   * @param off Where in `data` the bytes start.
   * @param len How many bytes, from `off`, to take; 0 takes nothing.
   * @returns 0, or the TLS alert code (1 to 255) the client failed with.
   */
  receive(level: i32, data: u8[], off: i32, len: i32): i32 {
    if (this.state === TLS_CLIENT_STATE_FAILED) {
      return this.alert
    }
    if (off < 0 || len < 0 || off > toI32(data.length) - len) {
      return this.fail(TLS_ALERT_INTERNAL_ERROR)
    }
    if (len === 0) {
      return 0
    }
    if (level !== this.expectedLevel()) {
      return this.fail(TLS_ALERT_UNEXPECTED_MESSAGE)
    }
    const most: i32 = TLS_MAX_HANDSHAKE_MESSAGE + 4
    // `off + len` is within `data`, so stepping `from` through it never wraps.
    let from: i32 = off
    let rest: i32 = len
    while (rest > 0) {
      // A level's bytes may hold several messages, so they are taken a
      // largest message at a time, each read before the next is copied in.
      if (level !== this.expectedLevel()) {
        return this.fail(TLS_ALERT_UNEXPECTED_MESSAGE)
      }
      const held: i32 = this.inputLength
      // `drain` keeps `input` below one largest message, so `held` is never out of range.
      if (held < 0 || held > 65540 || from < 0 || rest < 1) {
        return this.fail(TLS_ALERT_INTERNAL_ERROR)
      }
      const room: i32 = most - held
      if (room <= 0 || room > 65540) {
        return this.fail(TLS_ALERT_DECODE_ERROR)
      }
      let take: i32 = room
      if (rest < room) {
        take = rest
      }
      this.reserveInput(held + take)
      const input: u8[] = this.input
      let at: i32 = held
      for (
        let j: i32 = from;
        j < toI32(data.length) && j - from < take && at >= 0 && at < toI32(input.length);
        j++
      ) {
        input[at] = data[j]
        at++
      }
      this.inputLength = at
      from = toI32(toI64(from) + toI64(take))
      rest = rest - take
      const alert: i32 = this.drain()
      if (alert !== 0) {
        return this.fail(alert)
      }
    }
    return 0
  }

  /**
   * Reads every whole message at the front of `input`, dropping each once
   * read, until a partial one is left or the state waits on the caller.
   * Answers 0 or the alert.
   */
  private drain(): i32 {
    while (this.state !== TLS_CLIENT_STATE_WAIT_AUTH && this.inputLength >= 4) {
      const input: u8[] = this.input
      // `input` holds at least `inputLength` bytes, so this never answers.
      if (toI32(input.length) < 4) {
        return TLS_ALERT_INTERNAL_ERROR
      }
      const length: i32 = (toI32(input[1]) << 16) | (toI32(input[2]) << 8) | toI32(input[3])
      // A 24-bit length is never negative; the second bound is the prover's copy of the first.
      if (length > TLS_MAX_HANDSHAKE_MESSAGE || length < 0 || length > 65536) {
        return TLS_ALERT_DECODE_ERROR
      }
      const whole: i32 = 4 + length
      if (this.inputLength < whole) {
        return 0
      }
      const type: i32 = toI32(input[0])
      const alert: i32 = this.handleMessage(type, length)
      if (alert !== 0) {
        return alert
      }
      if (!this.consume(whole)) {
        return TLS_ALERT_INTERNAL_ERROR
      }
      // Under TLS 1.2 the keys change after the ServerHelloDone, not the ServerHello.
      const endsFlight: boolean =
        type === TLS_HANDSHAKE_FINISHED ||
        type === (this.tls12 === null ? TLS_HANDSHAKE_SERVER_HELLO : TLS_HANDSHAKE_SERVER_HELLO_DONE)
      if (endsFlight && this.inputLength > 0) {
        return TLS_ALERT_UNEXPECTED_MESSAGE
      }
    }
    return 0
  }

  /**
   * Drops the first `count` bytes of `input`, moving the rest to its front;
   * false, dropping nothing, for a `count` past what is held, which `drain`
   * then answers with `internal_error`.
   */
  private consume(count: i32): boolean {
    const held: i32 = this.inputLength
    // `drain` drops a whole message it holds, so `count` is never past `held`.
    if (count < 0 || count > 65540 || held < 0 || held > 65540 || count > held) {
      return false
    }
    const rest: i32 = held - count
    const input: u8[] = this.input
    // What is held lies inside `input`, so the move below copies all of it;
    // the guards inside the loop are the prover's.
    if (held > toI32(input.length)) {
      return false
    }
    for (let k: i32 = 0; k < rest && k < toI32(input.length); k++) {
      const at: i32 = count + k
      if (at >= toI32(input.length)) {
        break
      }
      input[k] = input[at]
    }
    this.inputLength = rest
    return true
  }

  /** Dispatches one whole message, `input[0 .. 4 + length)`, of type `type`, by state. */
  private handleMessage(type: i32, length: i32): i32 {
    const tls12: Tls12ClientHandshake | null = this.tls12
    if (tls12 !== null) {
      return this.handleTls12(tls12, type, length)
    }
    switch (this.state) {
      case TLS_CLIENT_STATE_WAIT_SERVER_HELLO:
        return type === TLS_HANDSHAKE_SERVER_HELLO
          ? this.handleServerHello(length)
          : TLS_ALERT_UNEXPECTED_MESSAGE
      case TLS_CLIENT_STATE_WAIT_ENCRYPTED_EXTENSIONS:
        return type === TLS_HANDSHAKE_ENCRYPTED_EXTENSIONS
          ? this.handleEncryptedExtensions(length)
          : TLS_ALERT_UNEXPECTED_MESSAGE
      case TLS_CLIENT_STATE_WAIT_CERTIFICATE:
        if (type === TLS_HANDSHAKE_CERTIFICATE_REQUEST && !this.requested) {
          return this.handleCertificateRequest(length)
        }
        return type === TLS_HANDSHAKE_CERTIFICATE
          ? this.handleCertificate(length)
          : TLS_ALERT_UNEXPECTED_MESSAGE
      case TLS_CLIENT_STATE_WAIT_CERTIFICATE_VERIFY:
        return type === TLS_HANDSHAKE_CERTIFICATE_VERIFY
          ? this.handleCertificateVerify(length)
          : TLS_ALERT_UNEXPECTED_MESSAGE
      case TLS_CLIENT_STATE_WAIT_FINISHED:
        return type === TLS_HANDSHAKE_FINISHED ? this.handleFinished(length) : TLS_ALERT_UNEXPECTED_MESSAGE
      case TLS_CLIENT_STATE_CONNECTED:
        return type === TLS_HANDSHAKE_NEW_SESSION_TICKET
          ? this.handleTicket(length)
          : TLS_ALERT_UNEXPECTED_MESSAGE
      default:
        return TLS_ALERT_UNEXPECTED_MESSAGE
    }
  }

  /** One whole TLS 1.2 message after the ServerHello, `input[0 .. 4 + length)`, of type `type`. */
  private handleTls12(tls12: Tls12ClientHandshake, type: i32, length: i32): i32 {
    const alert: i32 = tls12.receive(type, this.input, length)
    if (alert !== 0) {
      return alert
    }
    if (tls12.awaitsAuth()) {
      this.certificates = tls12.certificates
      this.scheme = tls12.scheme
      this.content = tls12.content
      this.signature = tls12.signature
      this.state = TLS_CLIENT_STATE_WAIT_AUTH
    } else if (tls12.isDone()) {
      this.state = TLS_CLIENT_STATE_CONNECTED
    }
    return 0
  }

  /**
   * Whether the ServerHello in `view` picks TLS 1.2 and this client allows
   * it: no `supported_versions`, `legacy_version` 0x0303 and no downgrade
   * sentinel. `checkHello` names the refusal of any other.
   */
  private picksTls12(view: TlsServerFlightView): boolean {
    return (
      this.config.allowTls12 &&
      view.alert === 0 &&
      !view.hasSupportedVersions &&
      !view.isRetry &&
      view.legacyVersion === TLS_LEGACY_VERSION &&
      !tlsServerHelloDowngrade(view)
    )
  }

  /** A ServerHello that picks TLS 1.2, `input[0 .. 4 + length)`: the rest of the handshake is `tls12`'s. */
  private startTls12(length: i32): i32 {
    if (this.retried) {
      // The HelloRetryRequest before it already picked TLS 1.3.
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    const tls12: Tls12ClientHandshake = new Tls12ClientHandshake(this.clientRandom, this.config.groups)
    const alert: i32 = tls12.serverHello(
      this.input,
      length,
      this.firstHello,
      this.sessionId,
      this.sentServerName,
      this.config.alpn
    )
    if (alert !== 0) {
      return alert
    }
    // TLS 1.2 has no hybrid exchange; which of the two other keys it needs is the ServerKeyExchange's to say.
    exposeWith(this.mlkemSeed, TLS_CLIENT_FROM, tlsZeroHeld)
    this.firstHello = []
    this.suite = tls12.suite
    this.alpnChosen = tls12.alpnChosen
    this.tls12 = tls12
    this.state = TLS_CLIENT_STATE_WAIT_CERTIFICATE
    return 0
  }

  /**
   * The checks a ServerHello and a HelloRetryRequest share, in the order
   * that names a TLS 1.2 server for its version: the structure, then
   * `supported_versions` and the downgrade sentinel (§4.1.3), then the
   * extensions, the echoed session id, null compression and an offered
   * suite. Answers 0 or the alert.
   */
  private checkHello(view: TlsServerFlightView): i32 {
    if (view.alert !== 0) {
      return view.alert
    }
    if (!view.hasSupportedVersions) {
      return !view.isRetry && tlsServerHelloDowngrade(view)
        ? TLS_ALERT_ILLEGAL_PARAMETER
        : TLS_ALERT_PROTOCOL_VERSION
    }
    if (view.selectedVersion !== TLS_VERSION_13 || view.legacyVersion !== TLS_LEGACY_VERSION) {
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    if (view.extensionAlert !== 0) {
      return view.extensionAlert
    }
    if (
      view.sessionIdLength !== TLS_CLIENT_SESSION_ID_SIZE ||
      !timingSafeEqualAt(
        view.data,
        view.sessionIdAt,
        this.sessionId,
        TLS_CLIENT_FROM,
        TLS_CLIENT_SESSION_ID_SIZE
      ) ||
      view.compression !== 0
    ) {
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    if (this.config.suites.indexOf(view.suite) < 0) {
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    // §4.1.4: the ServerHello after a HelloRetryRequest keeps its suite.
    if (this.retried && view.suite !== this.suite) {
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    return 0
  }

  /**
   * Hashes the message `input[0 .. 4 + length)` into the transcript; false,
   * hashing nothing, for a length `drain` refuses (past 65,536), so a caller
   * fails the handshake rather than go on with a transcript short a message.
   */
  private hashMessage(length: i32): boolean {
    if (length < 0 || length > 65536) {
      return false
    }
    return this.transcript.tryUpdate(this.input, TLS_CLIENT_FROM, 4 + length)
  }

  /** A ServerHello or HelloRetryRequest, `input[0 .. 4 + length)`. */
  private handleServerHello(length: i32): i32 {
    const view: TlsServerFlightView = this.view
    tlsReadServerHello(view, this.input, 4, length)
    if (view.isRetry && this.retried) {
      // §4.1.4: a second HelloRetryRequest.
      return TLS_ALERT_UNEXPECTED_MESSAGE
    }
    if (this.picksTls12(view)) {
      return this.startTls12(length)
    }
    const checked: i32 = this.checkHello(view)
    if (checked !== 0) {
      return checked
    }
    if (view.isRetry) {
      return this.handleRetry(length)
    }
    if (!view.hasKeyShare) {
      return TLS_ALERT_MISSING_EXTENSION
    }
    if (view.shareGroup !== this.shareGroup) {
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    let shareSize: i32 = TLS_P256_SHARE_SIZE
    if (this.shareGroup === TLS_GROUP_X25519MLKEM768) {
      shareSize = TLS_X25519MLKEM768_SERVER_SHARE_SIZE
    } else if (this.shareGroup === TLS_GROUP_X25519) {
      shareSize = TLS_X25519_SHARE_SIZE
    }
    if (view.shareLength !== shareSize) {
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    if (!this.retried && !this.startTranscript(view.suite)) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    if (!this.hashMessage(length)) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    const alert: i32 = this.exchangeKeys()
    if (alert !== 0) {
      return alert
    }
    const pool: TlsSecretPool = this.secrets()
    const h: i32 = this.hashLength
    this.transcript.hashInto(this.hashes, TLS_CLIENT_FROM)
    if (
      !tlsDeriveSecretHeld(
        h,
        pool.handshake,
        "c hs traffic",
        this.hashes,
        TLS_CLIENT_FROM,
        pool.clientHandshake
      ) ||
      !tlsDeriveSecretHeld(
        h,
        pool.handshake,
        "s hs traffic",
        this.hashes,
        TLS_CLIENT_FROM,
        pool.serverHandshake
      )
    ) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    this.held =
      this.held |
      (1 << TLS_SECRET_HANDSHAKE) |
      (1 << TLS_SECRET_CLIENT_HANDSHAKE) |
      (1 << TLS_SECRET_SERVER_HANDSHAKE)
    this.state = TLS_CLIENT_STATE_WAIT_ENCRYPTED_EXTENSIONS
    return 0
  }

  /**
   * Starts the transcript over `suite`'s hash, from the first ClientHello;
   * false when the hash refuses the hello's window, so the caller fails the
   * handshake.
   */
  private startTranscript(suite: i32): boolean {
    this.suite = suite
    this.hashLength = tlsSuiteHashLength(suite)
    this.transcript.reset(this.hashLength)
    return this.transcript.tryUpdate(this.firstHello, TLS_CLIENT_FROM, toI32(this.firstHello.length))
  }

  /**
   * A HelloRetryRequest (§4.1.4), checked by `checkHello` already: it must
   * name a group the client offered and did not send a share for, or carry
   * a cookie, and changes the hello. The transcript restarts from
   * `message_hash` (§4.4.1), and the second ClientHello carries a share of
   * the new group and echoes the cookie. The keys of the groups not picked
   * are wiped now.
   */
  private handleRetry(length: i32): i32 {
    const view: TlsServerFlightView = this.view
    if (!view.hasKeyShare && !view.hasCookie) {
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    if (
      view.hasKeyShare &&
      (this.config.groups.indexOf(view.shareGroup) < 0 || view.shareGroup === this.shareGroup)
    ) {
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    this.retried = true
    if (!this.startTranscript(view.suite)) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    if (!this.transcript.tryRestartWithMessageHash()) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    if (!this.hashMessage(length)) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    if (view.hasCookie) {
      this.cookie = tlsCopyWindow(view.data, view.cookieAt, view.cookieLength)
    }
    if (view.hasKeyShare) {
      this.shareGroup = view.shareGroup
    }
    this.wipeUnpicked()
    // The first hello is not needed again; the second goes out after it.
    this.firstHello = []
    if (this.writeHello() < 0) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    return 0
  }

  /** Zeroes the private keys and the ML-KEM seed, once the exchange is done or cannot be. */
  private wipeKeys(): void {
    exposeWith(this.x25519Key, TLS_CLIENT_FROM, tlsZeroHeld)
    exposeWith(this.p256Key, TLS_CLIENT_FROM, tlsZeroHeld)
    exposeWith(this.mlkemSeed, TLS_CLIENT_FROM, tlsZeroHeld)
  }

  /**
   * Zeroes the keys the client's share does not use: the ML-KEM seed unless
   * the share is X25519MLKEM768, the x25519 key when it is secp256r1, and
   * the P-256 key otherwise.
   */
  private wipeUnpicked(): void {
    if (this.shareGroup !== TLS_GROUP_X25519MLKEM768) {
      exposeWith(this.mlkemSeed, TLS_CLIENT_FROM, tlsZeroHeld)
    }
    if (this.shareGroup === TLS_GROUP_SECP256R1) {
      exposeWith(this.x25519Key, TLS_CLIENT_FROM, tlsZeroHeld)
    } else {
      exposeWith(this.p256Key, TLS_CLIENT_FROM, tlsZeroHeld)
    }
  }

  /**
   * The ECDHE exchange with the server's share, `input[view.shareAt ..)`, and
   * the handshake secret from it. The private keys and the ML-KEM seed are
   * wiped on every path, and the shared and early secrets before it returns.
   * An all-zero x25519 secret is `illegal_parameter` (RFC 7748 §6.1, RFC 8446
   * §7.4.2), and so is a secp256r1 share that is not an uncompressed point on
   * the curve (§4.2.8.2); its shared secret is the product's x, which may be
   * zero.
   */
  private exchangeKeys(): i32 {
    const view: TlsServerFlightView = this.view
    const peer: u8[] = tlsCopyWindow(view.data, view.shareAt, view.shareLength)
    if (this.shareGroup === TLS_GROUP_X25519MLKEM768) {
      return this.exchangeHybrid(peer)
    }
    const isX25519: boolean = this.shareGroup === TLS_GROUP_X25519
    const shared: Secret<u8[]> | null = isX25519 ? x25519(this.x25519Key, peer) : p256Ecdh(this.p256Key, peer)
    this.wipeKeys()
    if (shared === null) {
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    if (isX25519 && expose(shared, tlsIsZeroSecret)) {
      wipe(shared)
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    const h: i32 = this.hashLength
    const early: Secret<u8[]> = tlsEarlySecret(h)
    const derived: boolean = tlsHandshakeSecretHeld(h, early, shared, this.secrets().handshake)
    wipe(early)
    wipe(shared)
    return derived ? 0 : TLS_ALERT_INTERNAL_ERROR
  }

  /**
   * The X25519MLKEM768 exchange (draft-ietf-tls-ecdhe-mlkem §3) with the
   * server's 1120-byte share, ML-KEM-768 ciphertext first and x25519 key
   * after: the shared secret is the ML-KEM secret then the x25519 one, 64
   * bytes, fed to the schedule as the ECDHE secret. The decapsulation key is
   * made from the seed here and wiped with the seed and both private keys on
   * every path. An all-zero x25519 secret is `illegal_parameter`, as it is
   * alone; a ciphertext ML-KEM cannot read gives the implicit-rejection
   * secret (FIPS 203 §6.3), so the handshake fails at the server's Finished.
   */
  private exchangeHybrid(peer: u8[]): i32 {
    const ct: u8[] = tlsCopyWindow(peer, TLS_CLIENT_FROM, MLKEM768_CT_SIZE)
    const point: u8[] = tlsCopyWindow(peer, MLKEM768_CT_SIZE, X25519_SIZE)
    const dk: Secret<u8[]> | null = mlkem768DecapsulationKey(this.mlkemSeed)
    const classical: Secret<u8[]> | null = x25519(this.x25519Key, point)
    this.wipeKeys()
    if (dk === null || classical === null) {
      if (dk !== null) {
        wipe(dk)
      }
      if (classical !== null) {
        wipe(classical)
      }
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    const quantum: Secret<u8[]> | null = mlkem768Decaps(dk, ct)
    wipe(dk)
    if (quantum === null || expose(classical, tlsIsZeroSecret)) {
      if (quantum !== null) {
        wipe(quantum)
      }
      wipe(classical)
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    const shared: Secret<u8[]> = secret(new Array<u8>(TLS_CLIENT_HYBRID_SECRET_SIZE))
    exposeWith(quantum, shared, tlsClientPrependMlkem)
    exposeWith(classical, shared, tlsClientAppendX25519)
    wipe(quantum)
    wipe(classical)
    const h: i32 = this.hashLength
    const early: Secret<u8[]> = tlsEarlySecret(h)
    const derived: boolean = tlsHandshakeSecretHeld(h, early, shared, this.secrets().handshake)
    wipe(early)
    wipe(shared)
    return derived ? 0 : TLS_ALERT_INTERNAL_ERROR
  }

  /** EncryptedExtensions (§4.3.1): ALPN, if any, must be one the client offered, and `server_name` acknowledged only if sent. */
  private handleEncryptedExtensions(length: i32): i32 {
    const view: TlsServerFlightView = this.view
    tlsReadEncryptedExtensions(view, this.input, 4, length)
    if (view.alert !== 0) {
      return view.alert
    }
    if (view.extensionAlert !== 0) {
      return view.extensionAlert
    }
    if (view.serverNameAcknowledged && !this.sentServerName) {
      return TLS_ALERT_UNSUPPORTED_EXTENSION
    }
    if (view.hasAlpn) {
      const chosen: string = tlsWindowString(view.data, view.alpnAt, view.alpnLength)
      if (toI32(this.config.alpn.length) === 0) {
        // An extension the client never sent (§4.2).
        return TLS_ALERT_UNSUPPORTED_EXTENSION
      }
      if (this.config.alpn.indexOf(chosen) < 0) {
        // RFC 7301 §3.2 leaves the alert open; a protocol never offered is
        // a value the client cannot accept.
        return TLS_ALERT_ILLEGAL_PARAMETER
      }
      this.alpnChosen = chosen
    }
    if (!this.hashMessage(length)) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    this.state = TLS_CLIENT_STATE_WAIT_CERTIFICATE
    return 0
  }

  /** A CertificateRequest (§4.3.2): its context must be empty. What the answer needs is kept until the server's Finished, after which it is sent. */
  private handleCertificateRequest(length: i32): i32 {
    const view: TlsServerFlightView = this.view
    tlsReadCertificateRequest(view, this.input, 4, length)
    if (view.alert !== 0) {
      return view.alert
    }
    if (view.extensionAlert !== 0) {
      return view.extensionAlert
    }
    if (view.contextLength !== 0) {
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    this.requested = true
    this.requestAcceptsP256 = view.acceptsP256
    return this.hashMessage(length) ? 0 : TLS_ALERT_INTERNAL_ERROR
  }

  /** The server's Certificate (§4.4.2): its request context must be empty. The chain is copied out, and what CertificateVerify signs computed. */
  private handleCertificate(length: i32): i32 {
    const view: TlsServerFlightView = this.view
    tlsReadCertificate(view, this.input, 4, length)
    if (view.alert !== 0) {
      return view.alert
    }
    if (view.extensionAlert !== 0) {
      return view.extensionAlert
    }
    if (view.contextLength !== 0) {
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    this.certificates = tlsCopyCertificates(view)
    if (!this.hashMessage(length)) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    this.content = tlsCertificateVerifyContent(this.transcript.hash())
    this.state = TLS_CLIENT_STATE_WAIT_CERTIFICATE_VERIFY
    return 0
  }

  /** CertificateVerify (§4.4.3): a scheme the client offered. The signature is kept, unchecked, for the caller; the client then waits on it. */
  private handleCertificateVerify(length: i32): i32 {
    const view: TlsServerFlightView = this.view
    tlsReadCertificateVerify(view, this.input, 4, length)
    if (view.alert !== 0) {
      return view.alert
    }
    if (!tlsClientOffersScheme(view.scheme)) {
      return TLS_ALERT_ILLEGAL_PARAMETER
    }
    this.scheme = view.scheme
    this.signature = tlsCopyWindow(view.data, view.signatureAt, view.signatureLength)
    if (!this.hashMessage(length)) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    this.state = TLS_CLIENT_STATE_WAIT_AUTH
    return 0
  }

  /**
   * Answers the CertificateRequest: a Certificate (§4.4.2), and a
   * CertificateVerify (§4.4.3) over the transcript through it.
   * The Certificate is empty, with no CertificateVerify, when the
   * configuration has no chain or the server does not take the one scheme
   * the client signs with. False when the key does not sign.
   */
  private writeCertificate(): boolean {
    const own: TlsClientCertificate | null = this.requestAcceptsP256 ? this.config.clientCertificate : null
    const chain: u8[][] = own === null ? [] : own.chain
    const none: u8[] = []
    const at: i32 = this.outputHandshakeLength
    const certificateEnd: i32 = tlsWriteCertificate(none, at, chain)
    // The configuration's check keeps this near one handshake message's 65,540 bytes.
    if (certificateEnd < 0 || certificateEnd > 1073741823) {
      return false
    }
    this.reserveHandshake(certificateEnd + TLS_CLIENT_CERTIFICATE_VERIFY_MAX + TLS_CLIENT_FINISHED_MAX)
    tlsWriteCertificate(this.outputHandshake, at, chain)
    if (!this.sent(TLS_LEVEL_HANDSHAKE, at, certificateEnd)) {
      return false
    }
    if (own === null) {
      return true
    }
    const signature: u8[] | null = tlsSignEcdsaP256(
      own.key,
      tlsClientCertificateVerifyContent(this.transcript.hash())
    )
    if (signature === null) {
      return false
    }
    const end: i32 = tlsWriteCertificateVerify(
      this.outputHandshake,
      certificateEnd,
      TLS_SIGNATURE_ECDSA_SECP256R1_SHA256,
      signature
    )
    return this.sent(TLS_LEVEL_HANDSHAKE, certificateEnd, end)
  }

  /**
   * The server's Finished (§4.4.4), checked with `timingSafeEqualAt` against the one
   * its handshake secret gives (`decrypt_error` if it differs). Then the
   * master secret, the application and exporter secrets, and the client's
   * own flight at the Handshake level: the Certificate and CertificateVerify
   * a CertificateRequest asked for, and its Finished. The handshake secret is wiped.
   */
  private handleFinished(length: i32): i32 {
    const h: i32 = this.hashLength
    if (length !== h) {
      return TLS_ALERT_DECODE_ERROR
    }
    const pool: TlsSecretPool = this.secrets()
    this.transcript.hashInto(this.hashes, TLS_CLIENT_FROM)
    const expected: u8[] | null = tlsFinishedVerifyDataHeld(
      h,
      pool.serverHandshake,
      this.hashes,
      TLS_CLIENT_FROM
    )
    if (expected === null) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    const matches: boolean = timingSafeEqualAt(this.input, 4, expected, TLS_CLIENT_FROM, h)
    secureZero(expected)
    if (!matches) {
      return TLS_ALERT_DECRYPT_ERROR
    }
    if (!this.hashMessage(length)) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    this.transcript.hashInto(this.hashes, TLS_CLIENT_FROM)
    // The master secret is derived over the handshake secret, which has no
    // other use left.
    if (
      !tlsMasterSecretHeld(h, pool.handshake, pool.handshake) ||
      !tlsDeriveSecretHeld(
        h,
        pool.handshake,
        "c ap traffic",
        this.hashes,
        TLS_CLIENT_FROM,
        pool.clientApplication
      ) ||
      !tlsDeriveSecretHeld(
        h,
        pool.handshake,
        "s ap traffic",
        this.hashes,
        TLS_CLIENT_FROM,
        pool.serverApplication
      ) ||
      !tlsDeriveSecretHeld(h, pool.handshake, "exp master", this.hashes, TLS_CLIENT_FROM, pool.exporter)
    ) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    pool.zero(TLS_SECRET_HANDSHAKE)
    if (this.requested) {
      if (!this.writeCertificate()) {
        return TLS_ALERT_INTERNAL_ERROR
      }
      this.transcript.hashInto(this.hashes, TLS_CLIENT_FROM)
    }
    const verifyData: u8[] | null = tlsFinishedVerifyDataHeld(
      h,
      pool.clientHandshake,
      this.hashes,
      TLS_CLIENT_FROM
    )
    if (verifyData === null) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    const at: i32 = this.outputHandshakeLength
    const end: i32 = tlsWriteFinished(this.outputHandshake, at, verifyData, TLS_CLIENT_FROM, h)
    secureZero(verifyData)
    if (!this.sent(TLS_LEVEL_HANDSHAKE, at, end)) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    this.held =
      (this.held |
        (1 << TLS_SECRET_CLIENT_APPLICATION) |
        (1 << TLS_SECRET_SERVER_APPLICATION) |
        (1 << TLS_SECRET_EXPORTER)) &
      ~(1 << TLS_SECRET_HANDSHAKE)
    this.state = TLS_CLIENT_STATE_CONNECTED
    return 0
  }

  /** A NewSessionTicket (§4.6.1) once connected: checked for its structure and dropped, since this client does not resume. */
  private handleTicket(length: i32): i32 {
    tlsReadNewSessionTicket(this.view, this.input, 4, length)
    return this.view.alert
  }

  /**
   * The server's DER certificates, leaf first; empty before its Certificate is read.
   *
   * @returns The client's own list, not a copy, for the caller to check before `authenticate`.
   */
  peerCertificates(): u8[][] {
    return this.certificates
  }

  /**
   * The CertificateVerify scheme (`TLS_SIGNATURE_*`), or the ServerKeyExchange's under TLS 1.2; 0
   * before it is read.
   *
   * @returns The signature scheme code point the server signed with, or 0.
   */
  verifyScheme(): i32 {
    return this.scheme
  }

  /**
   * What the CertificateVerify signature is over (§4.4.3): 64 spaces, the server's context string, a
   * zero byte and the transcript hash. Under TLS 1.2, what the ServerKeyExchange signature is over:
   * the two randoms and the server's key exchange parameters.
   *
   * @returns The client's own bytes, not a copy; empty before the server's Certificate is read, or
   *   under TLS 1.2 before its ServerKeyExchange is.
   */
  verifyContent(): u8[] {
    return this.content
  }

  /**
   * The CertificateVerify signature as sent, or the ServerKeyExchange's under TLS 1.2: DER for ECDSA,
   * raw for RSA-PSS and for the RSA PKCS#1 v1.5 only TLS 1.2 allows.
   *
   * @returns The client's own bytes, not a copy; empty before the message that carries it is read.
   */
  verifySignature(): u8[] {
    return this.signature
  }

  /**
   * The ALPN protocol the server chose, or empty when it chose none.
   *
   * @returns One of the configuration's `alpn` protocols, or the empty string.
   */
  alpn(): string {
    return this.alpnChosen
  }

  /**
   * The version the server's ServerHello picked.
   *
   * @returns 0x0304 for TLS 1.3, 0x0303 for TLS 1.2, or 0 before a ServerHello is accepted.
   */
  version(): i32 {
    if (this.tls12 !== null) {
      return TLS_LEGACY_VERSION
    }
    return this.known(TLS_SECRET_SERVER_HANDSHAKE) ? TLS_VERSION_13 : 0
  }

  /**
   * The caller's verdict on the server's chain and signature, at
   * `TLS_CLIENT_STATE_WAIT_AUTH`: `true` goes on to the server's Finished,
   * reading what was held meanwhile; `false` is `reject(bad_certificate)`.
   * Answers 0 or the alert; in any other state the client fails with
   * `internal_error`.
   *
   * Under TLS 1.2 `true` is a verdict on the chain alone: the client checks
   * the ServerKeyExchange signature under the leaf's key here, answers
   * `decrypt_error` or `bad_certificate` when it does not hold, and only then
   * writes its ClientKeyExchange and Finished.
   *
   * @param ok True when the caller has checked the chain against its trust and the signature over
   *   `verifyContent()`, and accepts the server.
   * @returns 0, or the TLS alert code the client failed with.
   */
  authenticate(ok: boolean): i32 {
    if (!ok) {
      return this.reject(TLS_ALERT_BAD_CERTIFICATE)
    }
    if (this.state === TLS_CLIENT_STATE_FAILED) {
      return this.alert
    }
    if (this.state !== TLS_CLIENT_STATE_WAIT_AUTH) {
      return this.fail(TLS_ALERT_INTERNAL_ERROR)
    }
    const tls12: Tls12ClientHandshake | null = this.tls12
    if (tls12 !== null) {
      const refused: i32 = this.answerTls12(tls12)
      return refused === 0 ? 0 : this.fail(refused)
    }
    this.state = TLS_CLIENT_STATE_WAIT_FINISHED
    const alert: i32 = this.drain()
    if (alert !== 0) {
      return this.fail(alert)
    }
    return 0
  }

  /**
   * The client's TLS 1.2 flight, once the caller has accepted the chain: its
   * cleartext messages go on the Initial output and its Finished, which the
   * record layer seals under the new keys, on the Handshake output.
   */
  private answerTls12(tls12: Tls12ClientHandshake): i32 {
    const signed: i32 = tls12.checkSignature()
    if (signed !== 0) {
      return signed
    }
    const flight: u8[] = []
    const alert: i32 = tls12.secondFlight(this.x25519Key, this.p256Key, flight)
    this.wipeKeys()
    if (alert !== 0) {
      return alert
    }
    const finished: u8[] = tls12.clientFinished()
    if (toI32(finished.length) === 0) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    this.outputInitial = flight
    this.outputInitialLength = toI32(flight.length)
    this.outputHandshake = finished
    this.outputHandshakeLength = toI32(finished.length)
    this.state = TLS_CLIENT_STATE_WAIT_FINISHED
    return 0
  }

  /**
   * Refuses the server at `TLS_CLIENT_STATE_WAIT_AUTH` with `alert`, the
   * caller's reason (`bad_certificate`, `certificate_expired`,
   * `unknown_ca`, `decrypt_error`…): the client fails with it and answers it.
   * An alert outside 1 to 255 is taken as `bad_certificate`. In any other
   * state the client fails with `internal_error`.
   *
   * @param alert The TLS alert code to fail with, 1 to 255 (a `TLS_ALERT_*`).
   * @returns The alert the client failed with: `alert`, `bad_certificate`, `internal_error`, or the
   *   earlier alert of a client that had already failed.
   */
  reject(alert: i32): i32 {
    if (this.state === TLS_CLIENT_STATE_FAILED) {
      return this.alert
    }
    if (this.state !== TLS_CLIENT_STATE_WAIT_AUTH) {
      return this.fail(TLS_ALERT_INTERNAL_ERROR)
    }
    return this.fail(alert >= 1 && alert <= 255 ? alert : TLS_ALERT_BAD_CERTIFICATE)
  }

  /**
   * A message the client wrote at `level`, `output[at .. end)`, goes into the transcript once its hash
   * is known and stays on the output. Answers false, taking nothing, for a window past 2^30 - 1.
   */
  private sent(level: i32, at: i32, end: i32): boolean {
    // Every writer ends at or below 2^30 - 1, so this never refuses.
    if (at < 0 || at > 1073741823 || end < 0 || end > 1073741823) {
      return false
    }
    if (level === TLS_LEVEL_INITIAL) {
      if (this.hashLength !== 0 && !this.transcript.tryUpdate(this.outputInitial, at, end - at)) {
        return false
      }
      this.outputInitialLength = end
    } else {
      if (!this.transcript.tryUpdate(this.outputHandshake, at, end - at)) {
        return false
      }
      this.outputHandshakeLength = end
    }
    return true
  }

  /**
   * The handshake bytes written at `level` since the last call, in a fresh array, and forgets them.
   *
   * @param level `TLS_LEVEL_INITIAL` for ClientHellos or `TLS_LEVEL_HANDSHAKE` for the client's Finished and
   *   what goes before it.
   * @returns A copy the caller owns, empty when nothing waits or for any other level.
   */
  takeOutput(level: i32): u8[] {
    const none: u8[] = []
    switch (level) {
      case TLS_LEVEL_INITIAL: {
        const out: u8[] = tlsCopyWindow(this.outputInitial, TLS_CLIENT_FROM, this.outputInitialLength)
        this.outputInitialLength = 0
        return out
      }
      case TLS_LEVEL_HANDSHAKE: {
        const out: u8[] = tlsCopyWindow(this.outputHandshake, TLS_CLIENT_FROM, this.outputHandshakeLength)
        this.outputHandshakeLength = 0
        return out
      }
      default:
        return none
    }
  }

  /**
   * Forgets the handshake bytes written at `level`, which a carrier has read out of the buffer itself.
   *
   * @internal Read by `net/tls/record-client.ts`.
   */
  clearOutput(level: i32): void {
    if (level === TLS_LEVEL_INITIAL) {
      this.outputInitialLength = 0
    } else if (level === TLS_LEVEL_HANDSHAKE) {
      this.outputHandshakeLength = 0
    }
  }
}
