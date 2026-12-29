// Opt-out (`--allow-panics`): a bench's server, whose buffers are sized by
// the constants beside it, so an index out of range is a bug to stop on.
//
/**
 * The 64 Hz echo the server rows time: groups of 16 clients, one input in
 * from each and one 1,000-byte answer out to each on every tick, over
 * WebTransport datagrams with TLS on.
 *
 *     echo PORT CPU CLIENTS SECONDS quic|plain
 *
 * It listens on PORT of 127.0.0.1, pinned to CPU, and waits for CLIENTS clients
 * and then for a byte on its input, so that several of these start as one. It
 * warms up, runs SECONDS of ticks and prints what it measured (`wire.ts`).
 * `plain` is the far side of a relay: the same tick over bare UDP, since a
 * relay ends the encryption.
 *
 * Between ticks it sleeps in whole milliseconds, the finest `pollWait`
 * takes, and polls without sleeping through the last part of one. An input is
 * opened when it arrives and answered on the next tick. A client whose input
 * missed the tick is sent an answer all the same.
 *
 * Every delay counts from the time a tick was due, never from the time it
 * began, and counts once for each group. One process that answers its groups
 * in turn and a process for each group are then timed alike: the last group's
 * wait for the ones before it is a late start, as a wait for the core is.
 */
import { H3_ERROR, H3_NEED_MORE } from "nish/net/http3"
import { Http3Server } from "nish/net/http3-server"
import { QUIC_CONN_STATIC_KEY_SIZE } from "nish/net/quic"
import { QUIC_LISTENER_ENTROPY_SIZE } from "nish/net/quic-listener"
import { WT_DATAGRAM, WT_SESSION, WebTransport, WebTransportConfig } from "nish/net/webtransport"
import { write, writeError } from "nish:io"
import { pollAdd, pollCreate, pollWait, udpBind, udpRecvFrom, udpSendTo } from "nish:net"
import { monotonicNanos, setCpuAffinity } from "nish:process"
import { Secret, secret, wipe } from "nish:secret"
import { relayH3Config, relayQuicConfig } from "../../../examples/relay/relay"
import { leafCertificate, leafPrivate } from "../../../tests/link/net_tls_common/server"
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
  REPEAT,
  TICK_NS,
  UNCONNECTED,
  WARMING,
  fileKb,
  get64,
  peakKb,
  put64,
} from "./wire"

const ZERO: i32 = 0
const SMALL: i32 = 2048
const NONE: i64 = -1
const NOTHING: i64 = 0
/** The ticks run before the measured ones: half a second. */
const WARM_TICKS: i64 = 32
/** How long the clients have to connect. */
const CONNECT_NS: i64 = 20000000000
/** A tick this late ends the run: the core is past what it can carry. */
const HOPELESS_NS: i64 = 200000000

const random = (n: i32): u8[] => {
  const out: u8[] = new Array<u8>(n)
  if (crypto.getRandomValues(out).isErr()) {
    panic("echo: no randomness")
  }
  return out
}

/** An input of each client, by slot. */
class Inputs {
  stamps: i64[]
  /** When the input was opened, or -1 where the slot has none. */
  opened: i64[]
  /** The wake that read it. */
  woke: i64[]

  constructor(clients: i32) {
    this.stamps = new Array<i64>(clients)
    this.opened = new Array<i64>(clients)
    this.woke = new Array<i64>(clients)
    for (let slot: i32 = 0; slot < clients; slot++) {
      this.opened[slot] = NONE
    }
  }
}

/** The clients, their inputs, and what the run counts. */
class Echo {
  server: Http3Server
  wtConfig: WebTransportConfig
  wts: WebTransport[]
  /** By slot: the session, or -1. */
  sessions: i64[]
  /** By slot: the id its client sends, or -1 before its first input. */
  ids: i64[]
  /** The inputs this tick answers, and those that came in since it began. */
  answering: Inputs
  waiting: Inputs
  /** By slot, for `plain`: where the relay sends from. */
  addresses: u8[][]
  input: u8[]
  from: u8[]
  meta: i32[]
  answer: u8[]
  sent: i64 = 0
  refused: i64 = 0
  /** Inputs sent before one tick was due and answered only at the next. */
  missed: i64 = 0
  /** By group and tick: from the due time until the group's answers began. */
  late: Histogram
  /** By input: the time to open and answer it, less its wait for the due time. */
  cost: Histogram
  clients: i32
  fd: i32
  connected: i32 = 0
  quic: boolean

  constructor(clients: i32, fd: i32, quic: boolean) {
    this.clients = clients
    this.fd = fd
    this.quic = quic
    const config = relayQuicConfig(
      [leafCertificate()],
      random(QUIC_CONN_STATIC_KEY_SIZE),
      random(QUIC_CONN_STATIC_KEY_SIZE)
    )
    this.server = new Http3Server(
      config,
      relayH3Config(),
      fd,
      quic ? clients : 1,
      random(QUIC_LISTENER_ENTROPY_SIZE)
    )
    this.wtConfig = new WebTransportConfig()
    this.wtConfig.maxStreams = 1
    this.wtConfig.maxPending = 0
    this.wts = []
    this.sessions = []
    this.ids = []
    this.answering = new Inputs(clients)
    this.waiting = new Inputs(clients)
    this.addresses = []
    for (let k: i32 = 0; k < clients; k++) {
      this.sessions.push(NONE)
      this.ids.push(NONE)
      this.addresses.push(new Array<u8>(ADDRESS_BYTES))
    }
    this.input = new Array<u8>(SMALL)
    this.from = new Array<u8>(ADDRESS_BYTES)
    this.meta = new Array<i32>(2)
    this.answer = new Array<u8>(ANSWER_BYTES)
    this.late = new Histogram()
    this.cost = new Histogram()
  }

  /** Reads and opens every input waiting. */
  receive(key: Secret<u8[]>): void {
    const woke: i64 = monotonicNanos()
    if (!this.quic) {
      this.receivePlain(woke)
      return
    }
    const server: Http3Server = this.server
    const now: i64 = woke / 1000000
    server.clock(woke / 1000)
    server.receive(now, key)
    server.tick(now)
    let slot: i32 = server.ready()
    while (slot >= 0) {
      this.serve(slot, woke)
      slot = server.ready()
    }
    server.flush(now)
  }

  receivePlain(woke: i64): void {
    let size: i32 = udpRecvFrom(this.fd, this.input, ZERO, SMALL, this.from, this.meta)
    while (size >= 0) {
      if (size >= INPUT_BYTES) {
        const id: i32 = toI32(get64(this.input, AT_CLIENT))
        if (id >= 0 && id < this.clients) {
          if (this.sessions[id] < 0) {
            this.sessions[id] = 0
            this.connected = this.connected + 1
          }
          for (let k: i32 = 0; k < ADDRESS_BYTES; k++) {
            this.addresses[id][k] = this.from[k]
          }
          this.take(id, this.input, ZERO, woke)
        }
      }
      size = udpRecvFrom(this.fd, this.input, ZERO, SMALL, this.from, this.meta)
    }
  }

  serve(slot: i32, woke: i64): void {
    while (toI32(this.wts.length) <= slot) {
      this.wts.push(new WebTransport(this.wtConfig, this.server.connection(toI32(this.wts.length))))
    }
    const wt: WebTransport = this.wts[slot]
    let event: i32 = wt.next()
    while (event !== H3_NEED_MORE && event !== H3_ERROR) {
      if (event === WT_SESSION) {
        wt.accept(wt.sessionId)
        this.sessions[slot] = wt.sessionId
        this.connected = this.connected + 1
      } else if (event === WT_DATAGRAM && wt.dataLength >= INPUT_BYTES) {
        this.take(slot, wt.data, wt.dataStart, woke)
      }
      event = wt.next()
    }
  }

  /**
   * Keeps the input at `buf[at ..)` for the next tick. Where two came in for one
   * tick the first is the one timed: it waited longer, and one answer serves both.
   */
  take(slot: i32, buf: u8[], at: i32, woke: i64): void {
    if (this.waiting.opened[slot] >= 0) {
      return
    }
    this.ids[slot] = get64(buf, at + AT_CLIENT)
    this.waiting.stamps[slot] = get64(buf, at + AT_STAMP)
    this.waiting.opened[slot] = monotonicNanos()
    this.waiting.woke[slot] = woke
  }

  /** One tick, due at `due`: every group answered in turn, the socket emptied after each. */
  tick(due: i64, measured: boolean, key: Secret<u8[]>): void {
    // The last tick emptied the one that now waits.
    const inputs: Inputs = this.waiting
    this.waiting = this.answering
    this.answering = inputs
    for (let first: i32 = 0; first < this.clients; first += GROUP) {
      const end: i32 = Math.min(first + GROUP, this.clients)
      const start: i64 = monotonicNanos()
      if (measured) {
        this.late.add(start - due)
      }
      for (let slot: i32 = first; slot < end; slot++) {
        this.send(slot, due, measured)
      }
      if (this.quic) {
        this.server.flush(start / 1000000)
      }
      const sent: i64 = monotonicNanos()
      for (let slot: i32 = first; slot < end; slot++) {
        if (inputs.opened[slot] >= 0) {
          if (measured) {
            this.count(inputs, slot, due, sent)
          }
          inputs.opened[slot] = NONE
        }
      }
      this.receive(key)
    }
  }

  /** Counts the input of `slot`, answered at `sent` by the tick due at `due`. */
  count(inputs: Inputs, slot: i32, due: i64, sent: i64): void {
    const stamp: i64 = inputs.stamps[slot]
    const woke: i64 = inputs.woke[slot]
    // A wake after the due time found the input already late: it counts from then.
    const begin: i64 = woke < due ? woke : Math.max(due, stamp)
    this.cost.add(sent - begin - Math.max(NOTHING, due - inputs.opened[slot]))
    if (stamp < due - TICK_NS) {
      this.missed = this.missed + 1
    }
  }

  /**
   * Answers `slot`, with or without a new input, as a game sends its state. A
   * core that falls behind on inputs is then not let off the answers.
   */
  send(slot: i32, due: i64, measured: boolean): void {
    const opened: i64 = this.answering.opened[slot]
    put64(this.answer, AT_STAMP, this.answering.stamps[slot])
    put64(this.answer, AT_HOLD, Math.max(NOTHING, due - opened))
    put64(this.answer, AT_OWNER, this.ids[slot])
    this.answer[AT_KIND] = WARMING
    if (measured) {
      this.answer[AT_KIND] = opened >= 0 ? FRESH : REPEAT
    }
    let status: i32 = 0
    if (this.quic) {
      status = this.wts[slot].sendDatagram(this.sessions[slot], this.answer, ZERO, ANSWER_BYTES)
      this.server.touch(slot)
    } else {
      status = udpSendTo(this.fd, this.answer, ZERO, ANSWER_BYTES, this.addresses[slot], ZERO, ZERO)
    }
    if (measured) {
      if (status < 0) {
        this.refused = this.refused + 1
      } else {
        this.sent = this.sent + 1
      }
    }
  }
}

export const main = (): i32 => {
  const args: string[] = process.argv
  if (args.length < 6) {
    writeError("usage: echo PORT CPU CLIENTS SECONDS quic|plain\n")
    return 2
  }
  const clients: i32 = parseInt(args[3])
  const ticks: i64 = (toI64(parseInt(args[4])) * 1000000000) / TICK_NS
  const pinned: i32 = setCpuAffinity(parseInt(args[2]))
  if (pinned < 0) {
    writeError(`echo: could not pin to CPU ${args[2]} (${pinned})\n`)
    return 1
  }
  const port: i32 = parseInt(args[1])
  let fd: i32 = udpBind("127.0.0.1", port, 2)
  if (fd === -95) {
    fd = udpBind("127.0.0.1", port, 0)
  }
  if (fd < 0) {
    writeError(`echo: could not bind port ${port} (${fd})\n`)
    return 1
  }
  const echo = new Echo(clients, fd, args[5] === "quic")
  const key: Secret<u8[]> = secret(leafPrivate())
  const loop: i32 = pollCreate()
  const ready: i32[] = new Array<i32>(16)
  pollAdd(loop, fd, 1, ZERO)
  write("listening\n")

  const limit: i64 = monotonicNanos() + CONNECT_NS
  while (echo.connected < clients) {
    if (monotonicNanos() > limit) {
      writeError(`echo: ${echo.connected} of ${clients} clients connected\n`)
      echo.server.stop()
      wipe(key)
      return UNCONNECTED
    }
    pollWait(loop, ready, 1)
    echo.receive(key)
  }
  write("connected\n")
  const gate: i32 = pollCreate()
  pollAdd(gate, ZERO, 1, ZERO)
  while (pollWait(gate, ready, 0) === 0) {
    pollWait(loop, ready, 1)
    echo.receive(key)
  }

  // On the grid every process of the machine shares, so the groups of a layout
  // with a process each are due at one moment, as they are inside one process.
  let due: i64 = (monotonicNanos() / TICK_NS + 2) * TICK_NS
  let overrun: boolean = false
  for (let n: i64 = 0; n < WARM_TICKS + ticks && !overrun; n++) {
    let left: i64 = due - monotonicNanos()
    while (left > 0) {
      if (pollWait(loop, ready, toI32(left / 1000000)) > 0) {
        echo.receive(key)
      }
      left = due - monotonicNanos()
    }
    echo.tick(due, n >= WARM_TICKS, key)
    overrun = monotonicNanos() - due > HOPELESS_NS
    due = due + TICK_NS
  }
  write(
    `echo sent ${echo.sent} refused ${echo.refused} missed ${echo.missed} overrun ${overrun ? 1 : 0} peak ${peakKb()} files ${fileKb()}\n`
  )
  echo.late.print("late")
  echo.cost.print("answer")
  echo.server.stop()
  wipe(key)
  return 0
}
