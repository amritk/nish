// The TLS 1.2 key schedule and records (std/net/tls/prf12.ts and record12.ts)
// under an instruction count: `n` rounds that each run what one connection
// runs, on AES-128-GCM and ChaCha20-Poly1305 over SHA-256 and AES-256-GCM over
// SHA-384 in turn. A round derives the extended master secret, both directions'
// keys and both Finished verify_data, then seals a Finished-sized handshake
// record and two 256-byte application_data records and opens them on a peer
// with the same key. The inputs change by round but never by run. The count
// includes the HMAC and the AEAD, as a connection's does. It prints a sum over
// the verify_data, the lengths sealed and opened, and one opened byte a round.
import {
  TLS12_ECDHE_RSA_AES_128_GCM_SHA256,
  TLS12_ECDHE_RSA_AES_256_GCM_SHA384,
  TLS12_ECDHE_RSA_CHACHA20_POLY1305_SHA256,
  TLS12_RANDOM_SIZE,
  tls12ExtendedMasterSecret,
  tls12KeysInto,
  tls12SuiteHashLength,
  tls12SuiteIvLength,
  tls12SuiteKeyLength,
  tls12VerifyData,
} from "nish/net/tls/prf12"
import { TLS_CONTENT_APPLICATION_DATA, TLS_CONTENT_HANDSHAKE, TLS_MAX_RECORD } from "nish/net/tls/record"
import { Tls12RecordProtection } from "nish/net/tls/record12"
import { Secret, secret, wipe } from "nish:secret"

/** `length` fixed bytes that step by `step` from `from`. */
const stepped = (length: i32, from: i32, step: i32): u8[] => {
  const out: u8[] = new Array<u8>(length)
  for (let i: i32 = 0; i < toI32(out.length); i++) {
    out[i] = toU8((from + i * step) & 255)
  }
  return out
}

/** One suite's connection: both ends of the client's direction, and the arrays its keys land in. */
class Connection {
  suite: i32
  hashLength: i32
  sessionHash: u8[]
  clientKey: u8[]
  serverKey: u8[]
  clientIv: u8[]
  serverIv: u8[]
  sender: Tls12RecordProtection
  receiver: Tls12RecordProtection

  constructor(suite: i32) {
    this.suite = suite
    this.hashLength = tls12SuiteHashLength(suite)
    this.sessionHash = stepped(this.hashLength, 3, 13)
    this.clientKey = new Array<u8>(tls12SuiteKeyLength(suite))
    this.serverKey = new Array<u8>(tls12SuiteKeyLength(suite))
    this.clientIv = new Array<u8>(tls12SuiteIvLength(suite))
    this.serverIv = new Array<u8>(tls12SuiteIvLength(suite))
    this.sender = new Tls12RecordProtection()
    this.receiver = new Tls12RecordProtection()
  }

  /**
   * Derives and installs the keys, and answers a sum of both verify_data, or
   * -1 for a refusal.
   */
  handshake(preMaster: Secret<u8[]>, clientRandom: u8[], serverRandom: u8[]): i32 {
    const master: Secret<u8[]> | null = tls12ExtendedMasterSecret(
      this.hashLength,
      preMaster,
      this.sessionHash
    )
    if (master === null) {
      return -1
    }
    const derived: boolean = tls12KeysInto(
      this.suite,
      master,
      clientRandom,
      serverRandom,
      this.clientKey,
      this.serverKey,
      this.clientIv,
      this.serverIv
    )
    const client: u8[] | null = tls12VerifyData(this.hashLength, master, true, this.sessionHash)
    const server: u8[] | null = tls12VerifyData(this.hashLength, master, false, this.sessionHash)
    wipe(master)
    if (
      !derived ||
      client === null ||
      server === null ||
      !this.sender.install(this.suite, this.clientKey, this.clientIv) ||
      !this.receiver.install(this.suite, this.clientKey, this.clientIv)
    ) {
      return -1
    }
    let sum: i32 = 0
    for (const byte of client) {
      sum += toI32(byte)
    }
    for (const byte of server) {
      sum += toI32(byte)
    }
    return sum
  }

  /** Seals `data[0 .. len)` and opens it into `out`, and answers both lengths' sum, or the refusal. */
  exchange(type: i32, data: u8[], len: i32, record: u8[], out: u8[]): i32 {
    const sealed: i32 = this.sender.seal(type, data, 0, len, record, 0)
    const opened: i32 = sealed < 0 ? sealed : this.receiver.open(record, 0, sealed, out, 0)
    return opened < 0 ? opened : sealed + opened
  }
}

export const main = (): i32 => {
  const n: i32 = 750 // bench:n
  const preMaster: Secret<u8[]> = secret(stepped(32, 7, 29))
  const clientRandom: u8[] = stepped(TLS12_RANDOM_SIZE, 11, 5)
  const serverRandom: u8[] = stepped(TLS12_RANDOM_SIZE, 17, 3)
  const connections: Connection[] = [
    new Connection(TLS12_ECDHE_RSA_AES_128_GCM_SHA256),
    new Connection(TLS12_ECDHE_RSA_AES_256_GCM_SHA384),
    new Connection(TLS12_ECDHE_RSA_CHACHA20_POLY1305_SHA256),
  ]
  const data: u8[] = stepped(256, 0, 1)
  const record: u8[] = new Array<u8>(TLS_MAX_RECORD)
  const out: u8[] = new Array<u8>(TLS_MAX_RECORD)
  let sum: i64 = 0
  for (let round: i32 = 0; round < n; round++) {
    const connection = connections[round % 3]
    clientRandom[round & 31] = toU8(round & 255)
    data[round & 255] = toU8((round * 7) & 255)
    const verify: i32 = connection.handshake(preMaster, clientRandom, serverRandom)
    const finished: i32 = connection.exchange(TLS_CONTENT_HANDSHAKE, data, 16, record, out)
    const first: i32 = connection.exchange(TLS_CONTENT_APPLICATION_DATA, data, 256, record, out)
    const second: i32 = connection.exchange(TLS_CONTENT_APPLICATION_DATA, data, 256, record, out)
    if (verify < 0 || finished < 0 || first < 0 || second < 0) {
      wipe(preMaster)
      console.log(`round ${round} failed: ${verify} ${finished} ${first} ${second}`)
      return 1
    }
    sum += toI64(verify + finished + first + second) + toI64(out[round & 255])
  }
  wipe(preMaster)
  console.log(`${sum}`)
  return 0
}
