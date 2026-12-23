// Opt-out (`--allow-panics`): a bench's client, whose buffers are sized by
// the constants beside it, so an index out of range is a bug to stop on.
//
/**
 * The clients of the echo (`echo.ts`): each connects over QUIC, opens one
 * WebTransport session and sends an input 64 times a second.
 *
 *     load PORT STRIDE CPU FIRST CLIENTS PHASE direct
 *     load PORT STRIDE CPU FIRST CLIENTS PHASE relay SECRET ECHO_PORT
 *
 * It carries clients FIRST to FIRST + CLIENTS, pinned to CPU. Group g goes to
 * PORT + g × STRIDE. The clients' sends are spread evenly over the tick, PHASE
 * microseconds in, so that several of these processes interleave. `relay` signs
 * each client a grant with SECRET for the plain echo on ECHO_PORT, says HELLO
 * to the relay with it, and wraps each input as a DATA frame.
 *
 * Each client has its own address and socket, as real ones do: sharing one
 * would let the server send a whole group with one call.
 *
 * The handshake is `tests/link/net_quic_conn/client.ts`'s, whose packets are
 * a new array each. The packets of the run are read and written in place,
 * because this process must cost less than the server it measures. It stops
 * once the answers do, and prints what it saw (`wire.ts`).
 */
import {
  H3_FRAME_HEADERS,
  H3_STREAM_CONTROL,
  H3_STREAM_QPACK_DECODER,
  H3_STREAM_QPACK_ENCODER,
} from "nish/net/http3-frame"
import { QpackEncoder } from "nish/net/qpack"
import { QuicTransportParameters, quicEncodeTransportParameters } from "nish/net/quic-conn-params"
import {
  QUIC_FRAME_DATAGRAM,
  QUIC_FRAME_DATAGRAM_LENGTH,
  QuicFrame,
  quicParseFrame,
  quicPushStream,
  quicPutAck,
  quicPutDatagram,
} from "nish/net/quic-frame"
import {
  QuicHeader,
  QuicKeys,
  QuicPacket,
  quicDecryptPayload,
  quicParseHeaderInto,
  quicPutShortHeader,
  quicSealInPlace,
  quicUnprotectHeader,
} from "nish/net/quic-packet"
import { TLS_AES_128_GCM_SHA256 } from "nish/net/tls/schedule"
import { write, writeError } from "nish:io"
import {
  NET_SO_RCVBUF,
  netAddress,
  netSetOption,
  pollAdd,
  pollCreate,
  pollWait,
  udpBind,
  udpRecvFrom,
  udpSendTo,
} from "nish:net"
import { monotonicNanos, setCpuAffinity } from "nish:process"
import {
  RELAY_DATA_HEADER,
  RELAY_HELLO,
  RELAY_HELLO_OK,
  RELAY_PROTOCOL_VERSION,
  relayEncodeData,
} from "../../../examples/relay/frame"
import {
  CLIENT_CONTROL,
  CLIENT_DECODER,
  CLIENT_ENCODER,
  h3Cat,
  h3Frame,
  h3Section,
  h3Varint,
} from "../../../tests/link/net_http3/peer"
import {
  QcClient,
  qcCrypto,
  qcFinishedPacket,
  qcHello,
  qcInitial,
  qcReadFlight,
  qcReceive,
  qcRetried,
  qcShort,
} from "../../../tests/link/net_quic_conn/client"
import { signGrant } from "../../../tests/link/net_relay/grants"
import {
  wtClientSettingIds,
  wtClientSettingValues,
  wtSettingsFrame,
} from "../../../tests/link/net_webtransport/peer"
import {
  ADDRESS_BYTES,
  ANSWER_BYTES,
  AT_CLIENT,
  AT_HOLD,
  AT_KIND,
  AT_OWNER,
  AT_STAMP,
  FRESH,
  GROUP,
  Histogram,
  INPUT_BYTES,
  TICK_NS,
  UNCONNECTED,
  WARMING,
  cpuNanos,
  get64,
  put64,
} from "./wire"

const ZERO: i32 = 0
const SMALL: i32 = 2048
const TAG: i32 = 16
const PN_BYTES: i32 = 4
const SCID_BYTES: i32 = 8
/** The ranges of answers an ACK names: enough for the numbers the server skips. */
const MAX_RANGES: i32 = 8
/** How long one client has to connect, and how long before it says its last flight again. */
const CONNECT_NS: i64 = 10000000000
const AGAIN_NS: i64 = 400000000
/** How long after the last answer the run is over, and how long the first may take. */
const QUIET_NS: i64 = 500000000
const FIRST_NS: i64 = 30000000000
/** How often the CPU time is read. */
const SAMPLE_NS: i64 = 50000000

/** What this process has seen of the answers. */
class Seen {
  answers: i64 = 0
  /** Packets the kernel would not take. */
  unsent: i64 = 0
  trip: Histogram
  last: i64 = 0
  began: i64 = 0
  spentThen: i64 = 0
  sampled: i64 = 0
  spentNow: i64 = 0
  welcomed: boolean = false

  constructor() {
    this.trip = new Histogram()
  }

  /** Counts the answer at `buf[at ..)`, which arrived at `now`, unless it is another client's than `id`. */
  take(buf: u8[], at: i32, id: i32, now: i64): void {
    if (get64(buf, at + AT_OWNER) !== toI64(id)) {
      return
    }
    this.last = now
    if (buf[at + AT_KIND] === WARMING) {
      return
    }
    if (this.began === 0) {
      this.began = now
      this.spentThen = cpuNanos()
      this.sampled = now
      this.spentNow = this.spentThen
    }
    if (now - this.sampled > SAMPLE_NS) {
      this.sampled = now
      this.spentNow = cpuNanos()
    }
    this.answers = this.answers + 1
    if (buf[at + AT_KIND] === FRESH) {
      this.trip.add(now - get64(buf, at + AT_STAMP) - get64(buf, at + AT_HOLD))
    }
  }
}

/** What every client of this process shares while it reads and writes packets. */
class Scratch {
  input: u8[]
  data: u8[]
  out: u8[]
  from: u8[]
  meta: i32[]
  header: QuicHeader
  packet: QuicPacket
  frame: QuicFrame
  seen: Seen

  constructor() {
    this.input = new Array<u8>(SMALL)
    this.data = new Array<u8>(SMALL)
    this.out = new Array<u8>(SMALL)
    this.from = new Array<u8>(ADDRESS_BYTES)
    this.meta = new Array<i32>(2)
    this.header = new QuicHeader()
    this.packet = new QuicPacket()
    this.frame = new QuicFrame()
    this.seen = new Seen()
  }
}

const params = (scid: u8[]): u8[] => {
  const p = new QuicTransportParameters()
  p.initialScid = scid
  p.hasInitialScid = true
  p.initialMaxData = 67108864
  p.initialMaxStreamDataBidiLocal = 16777216
  p.initialMaxStreamDataBidiRemote = 65536
  p.initialMaxStreamDataUni = 65536
  p.initialMaxStreamsBidi = 0
  p.initialMaxStreamsUni = 8
  p.activeConnectionIdLimit = 4
  p.maxDatagramFrameSize = 1500
  return quicEncodeTransportParameters(p)
}

/** The three control streams and the CONNECT that opens the session at `path`, as one payload. */
const opening = (path: string): u8[] => {
  const out: u8[] = []
  const settings: u8[] = wtSettingsFrame(wtClientSettingIds(), wtClientSettingValues())
  const control: u8[] = h3Cat([h3Varint(H3_STREAM_CONTROL), settings])
  quicPushStream(out, CLIENT_CONTROL, 0, control, ZERO, toI32(control.length), false)
  const encoder: u8[] = h3Varint(H3_STREAM_QPACK_ENCODER)
  quicPushStream(out, CLIENT_ENCODER, 0, encoder, ZERO, toI32(encoder.length), false)
  const decoder: u8[] = h3Varint(H3_STREAM_QPACK_DECODER)
  quicPushStream(out, CLIENT_DECODER, 0, decoder, ZERO, toI32(decoder.length), false)
  const connect: u8[] = h3Frame(
    H3_FRAME_HEADERS,
    h3Section(
      new QpackEncoder(),
      [":method", ":scheme", ":authority", ":path", ":protocol"],
      ["CONNECT", "https", "localhost", path, "webtransport"]
    )
  )
  quicPushStream(out, 0, 0, connect, ZERO, toI32(connect.length), false)
  return out
}

class Client {
  to: u8[]
  quic: QcClient
  read: QuicKeys | null = null
  write: QuicKeys | null = null
  number: i64 = 0
  /** The answers' packet numbers as `[smallest, largest]` pairs, highest first. */
  ranges: i64[]
  id: i32
  fd: i32
  sequence: i32 = 0
  rangeCount: i32 = 0
  relay: boolean

  constructor(id: i32, port: i32, relay: boolean) {
    this.id = id
    this.relay = relay
    this.fd = udpBind(`127.1.${id >> 7}.${(id & 127) + 1}`, 0, 0)
    this.to = new Array<u8>(ADDRESS_BYTES)
    if (this.fd < 0 || netAddress(this.to, "127.0.0.1", port) !== 0) {
      panic("load: could not open a socket")
    }
    const scid: u8[] = [193, 0, 0, 0, 0, 0, toU8(id >> 8), toU8(id & 255)]
    const first: u8[] = [161, 0, 0, 0, 0, 0, toU8(id >> 8), toU8(id & 255)]
    this.quic = new QcClient(TLS_AES_128_GCM_SHA256, scid)
    qcRetried(this.quic, first, [])
    this.ranges = new Array<i64>(MAX_RANGES * 2)
  }

  put(datagram: u8[]): void {
    udpSendTo(this.fd, datagram, ZERO, toI32(datagram.length), this.to, ZERO, ZERO)
  }

  /** Reads one waiting datagram as an array of its own, or null. */
  got(s: Scratch): u8[] | null {
    const size: i32 = udpRecvFrom(this.fd, s.input, ZERO, SMALL, s.from, s.meta)
    return size < 0 ? null : s.input.slice(0, size)
  }

  /** The handshake, then the session: true once the server has answered 200. */
  connect(loop: i32, ready: i32[], s: Scratch, path: string): boolean {
    const c: QcClient = this.quic
    const alpn: string = "h3"
    const hello: u8[] = qcHello([TLS_AES_128_GCM_SHA256], alpn, params(c.scid))
    c.before = hello
    const limit: i64 = monotonicNanos() + CONNECT_NS
    let again: i64 = 0
    let finished: boolean = false
    let looked: i32 = 0
    while (monotonicNanos() < limit) {
      if (monotonicNanos() > again) {
        if (finished) {
          this.put(qcFinishedPacket(c))
          this.put(qcShort(c, opening(path)))
        } else {
          this.put(qcInitial(c, qcCrypto(0, hello), 1200))
        }
        again = monotonicNanos() + AGAIN_NS
      }
      pollWait(loop, ready, 5)
      let datagram: u8[] | null = this.got(s)
      while (datagram !== null) {
        c.datagrams.push(datagram)
        qcReceive(c, datagram)
        datagram = this.got(s)
      }
      // The test client checks a signature against one fixed key, which is not the relay's: it mints its own.
      if (!finished && (qcReadFlight(c, 0, 0) || c.view.serverFinishedVerifies)) {
        finished = true
        again = 0
      }
      while (looked < toI32(c.appPayloads.length)) {
        const payload: u8[] = c.appPayloads[looked]
        looked++
        let at: i32 = 0
        while (
          at < toI32(payload.length) &&
          quicParseFrame(s.frame, payload, at, toI32(payload.length)) === 0
        ) {
          // The only thing the server says on stream 0 is the session's 200.
          if (s.frame.type >= 8 && s.frame.type <= 15 && s.frame.streamId === 0 && s.frame.dataLength > 0) {
            this.settle()
            return true
          }
          at = s.frame.end
        }
      }
    }
    return false
  }

  /** Takes what the run needs from the handshake's client. */
  settle(): void {
    const c: QcClient = this.quic
    this.read = c.appRead
    this.write = c.appWrite
    this.number = c.appPn
    for (let k: i32 = 0; k + 1 < toI32(c.appRanges.length); k += 2) {
      for (let pn: i64 = c.appRanges[k]; pn <= c.appRanges[k + 1]; pn++) {
        this.saw(pn)
      }
    }
  }

  /** Adds a packet number to the ACK. One that came out of order is left out. */
  saw(pn: i64): void {
    const r: i64[] = this.ranges
    if (this.rangeCount > 0 && pn <= r[1]) {
      return
    }
    if (this.rangeCount > 0 && pn === r[1] + 1) {
      r[1] = pn
      return
    }
    for (let k: i32 = MAX_RANGES * 2 - 1; k >= 2; k--) {
      r[k] = r[k - 2]
    }
    r[0] = pn
    r[1] = pn
    this.rangeCount = Math.min(this.rangeCount + 1, MAX_RANGES)
  }

  /** Sends `s.data[0 .. length)` as one datagram of the session, with an ACK of every answer so far. */
  send(s: Scratch, length: i32): void {
    const keys: QuicKeys | null = this.write
    if (keys === null) {
      return
    }
    const dcid: u8[] = this.quic.serverScid
    const start: i32 = quicPutShortHeader(
      s.out,
      ZERO,
      dcid,
      toI32(dcid.length),
      false,
      false,
      this.number,
      PN_BYTES
    )
    let at: i32 = quicPutAck(s.out, start, SMALL - TAG, this.ranges, this.rangeCount, 0)
    at = quicPutDatagram(s.out, at, SMALL - TAG, s.data, ZERO, length)
    const end: i32 = quicSealInPlace(keys, s.out, ZERO, start, at - start, this.number)
    if (end < 0) {
      panic("load: could not seal")
    }
    this.number = this.number + 1
    if (udpSendTo(this.fd, s.out, ZERO, end, this.to, ZERO, ZERO) < 0) {
      s.seen.unsent = s.seen.unsent + 1
    }
  }

  /** One input. Byte 0 is the session's id in a datagram, which is 0 for the first session. */
  input(s: Scratch): void {
    s.data[0] = 0
    if (!this.relay) {
      put64(s.data, 1 + AT_STAMP, monotonicNanos())
      put64(s.data, 1 + AT_CLIENT, toI64(this.id))
      this.send(s, 1 + INPUT_BYTES)
      return
    }
    put64(s.input, AT_STAMP, monotonicNanos())
    put64(s.input, AT_CLIENT, toI64(this.id))
    const size: i32 = relayEncodeData(s.data, 1, this.sequence, s.input, ZERO, INPUT_BYTES)
    this.sequence = (this.sequence + 1) & 65535
    this.send(s, 1 + size)
  }

  /** Reads every datagram waiting. */
  receive(s: Scratch): void {
    const keys: QuicKeys | null = this.read
    if (keys === null) {
      return
    }
    let size: i32 = udpRecvFrom(this.fd, s.input, ZERO, SMALL, s.from, s.meta)
    while (size >= 0) {
      const now: i64 = monotonicNanos()
      if (quicParseHeaderInto(s.header, s.input, ZERO, size, SCID_BYTES) >= 0 && (s.input[0] & 128) === 0) {
        const largest: i64 = this.rangeCount > 0 ? this.ranges[1] : -1
        const clear: u8[] = quicUnprotectHeader(keys, s.input, s.header, largest, s.packet)
        const payload: u8[] | null = quicDecryptPayload(keys, s.input, s.header, clear, s.packet)
        if (payload !== null) {
          this.saw(s.packet.packetNumber)
          this.frames(payload, s, now)
        }
      }
      size = udpRecvFrom(this.fd, s.input, ZERO, SMALL, s.from, s.meta)
    }
  }

  frames(payload: u8[], s: Scratch, now: i64): void {
    const f: QuicFrame = s.frame
    let at: i32 = 0
    while (at < toI32(payload.length) && quicParseFrame(f, payload, at, toI32(payload.length)) === 0) {
      if ((f.type === QUIC_FRAME_DATAGRAM || f.type === QUIC_FRAME_DATAGRAM_LENGTH) && f.dataLength > 1) {
        const body: i32 = f.dataStart + 1
        const header: i32 = this.relay ? RELAY_DATA_HEADER : 0
        // The relay's own frames (a welcome, statistics) are shorter than any answer.
        if (f.dataLength === 1 + header + ANSWER_BYTES) {
          s.seen.take(payload, body + header, this.id, now)
        } else if (this.relay && toI32(payload[body]) === RELAY_HELLO_OK) {
          s.seen.welcomed = true
        }
      }
      at = f.end
    }
  }

  /** Shows the relay a grant for the echo on `port`: true once it says welcome. */
  hello(loop: i32, ready: i32[], s: Scratch, secret: string, port: string): boolean {
    const grant: string = signGrant(
      `{"host":"127.0.0.1","port":${port},"expiresAt":4102444800000,"nonce":"n${this.id}"}`,
      secret
    )
    s.data[0] = 0
    s.data[1] = toU8(RELAY_HELLO)
    s.data[2] = toU8(RELAY_PROTOCOL_VERSION)
    for (let k: i32 = 0; k < toI32(grant.length); k++) {
      s.data[3 + k] = toU8(grant.charCodeAt(k))
    }
    s.data[3 + toI32(grant.length)] = 0
    s.seen.welcomed = false
    this.send(s, toI32(grant.length) + 4)
    const limit: i64 = monotonicNanos() + CONNECT_NS
    while (!s.seen.welcomed && monotonicNanos() < limit) {
      pollWait(loop, ready, 5)
      this.receive(s)
    }
    return s.seen.welcomed
  }
}

export const main = (): i32 => {
  const args: string[] = process.argv
  if (args.length < 8) {
    writeError("usage: load PORT STRIDE CPU FIRST CLIENTS PHASE direct|relay [SECRET ECHO_PORT]\n")
    return 2
  }
  const base: i32 = parseInt(args[1])
  const stride: i32 = parseInt(args[2])
  const first: i32 = parseInt(args[4])
  const count: i32 = parseInt(args[5])
  const relay: boolean = args[7] === "relay"
  const pinned: i32 = setCpuAffinity(parseInt(args[3]))
  if (pinned < 0) {
    writeError(`load: could not pin to CPU ${args[3]} (${pinned})\n`)
    return 1
  }
  const s = new Scratch()
  const loop: i32 = pollCreate()
  const ready: i32[] = new Array<i32>(128)
  const clients: Client[] = []
  for (let k: i32 = 0; k < count; k++) {
    const id: i32 = first + k
    const c = new Client(id, base + (id / GROUP) * stride, relay)
    pollAdd(loop, c.fd, 1, k)
    netSetOption(c.fd, NET_SO_RCVBUF, 1048576)
    clients.push(c)
    if (
      !c.connect(loop, ready, s, relay ? "/cs" : "/echo") ||
      (relay && !c.hello(loop, ready, s, args[8], args[9]))
    ) {
      writeError(`load: client ${id} did not connect\n`)
      return UNCONNECTED
    }
  }

  // The clock is the machine's, so every one of these processes starts on the same grid.
  const phase: i64 = toI64(parseInt(args[6])) * 1000
  const start: i64 = (monotonicNanos() / TICK_NS + 1) * TICK_NS + phase
  s.seen.last = start + FIRST_NS
  let turn: i64 = 0
  let now: i64 = monotonicNanos()
  while (now - s.seen.last < QUIET_NS) {
    let due: i64 = start + (turn * TICK_NS) / toI64(count)
    while (due <= now) {
      clients[toI32(turn % toI64(count))].input(s)
      turn = turn + 1
      due = start + (turn * TICK_NS) / toI64(count)
    }
    const events: i32 = pollWait(loop, ready, 1)
    for (let k: i32 = 0; k < events; k++) {
      clients[ready[2 * k]].receive(s)
    }
    now = monotonicNanos()
  }
  const wall: i64 = s.seen.sampled - s.seen.began
  // -1 where Linux did not say, for the rig to throw the run out.
  const read: boolean = s.seen.spentNow >= 0 && s.seen.spentThen >= 0
  const used: i64 = read ? s.seen.spentNow - s.seen.spentThen : -1
  write(`load unsent ${s.seen.unsent} answers ${s.seen.answers} cpu ${used} wall ${wall}\n`)
  s.seen.trip.print("trip")
  return 0
}
