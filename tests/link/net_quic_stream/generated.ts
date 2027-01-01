// Two connections on one set of pools, driven by a seeded peer that mixes
// orderly traffic with the hostile kind: gaps, duplicates, overlapping
// retransmissions with the same and with other bytes, FIN and RESET_STREAM at
// any point, frames at and past the flow-control limits, and chunks
// acknowledged in any order, lost, and acknowledged after they were lost. A run
// ends by delivering what it still owes, where what was lost arrives only if it
// is sent again. Every
// byte read or sent, and how far each side has come, is checked against a model
// that keeps a whole stream in a plain array, with no ring, no window and no
// bitmap, so a byte that never arrived, one freed before the peer had it, or one
// left by the stream before, shows as a difference.
import { Suite } from "nish/testing";
import {
  QUIC_RECV_NONE,
  QUIC_RECV_RECV,
  QUIC_RECV_RESET_RECVD,
  QUIC_SEND_DATA_RECVD,
  QUIC_STREAM_END,
  QUIC_STREAM_ERR_RESET,
  QuicStream,
  QuicStreamPools,
  QuicStreams,
  quicStreamIsUni,
} from "nish/net/quic-stream";
import { n32, n64 } from "../net_quic_frame/typed";

/** The bytes of a stream's ring, small so a run goes round it many times. */
const GEN_RING: i32 = 256;
/** The most bytes a stream of the model carries. */
const GEN_STREAM: i32 = 4096;
/** The stream IDs a run uses: 0 to 63. */
const GEN_IDS: i32 = 64;
/** The most packets the end of a run takes to deliver what is owed: far more than it needs. */
const GEN_ROUNDS: i32 = 5000;
/** The modulus of the generator and of the trace: 2^31 - 1. */
const GEN_PRIME: i64 = 2147483647;

/** What one stream carried each way, kept whole. */
class GenModel {
  /** The bytes that arrived, by offset, and which of them did. */
  data: u8[] = new Array<u8>(GEN_STREAM);
  have: u8[] = new Array<u8>(GEN_STREAM);
  /** The bytes written to send, by offset. */
  sent: u8[] = new Array<u8>(GEN_STREAM);
  /** Which of those were acknowledged, and how far that goes without a gap. */
  acked: u8[] = new Array<u8>(GEN_STREAM);
  ackedTo: i32 = 0;
  contiguous: i32 = 0;
  highest: i32 = 0;
  read: i32 = 0;
  final: i32 = -1;
  written: i32 = 0;

  /** Forgets the stream, for the connection that takes the slot next. */
  clear(): void {
    this.data.fill(0);
    this.have.fill(0);
    this.sent.fill(0);
    this.acked.fill(0);
    this.ackedTo = 0;
    this.contiguous = 0;
    this.highest = 0;
    this.read = 0;
    this.final = -1;
    this.written = 0;
  }
}

/** One sent chunk or control frame, until it is acknowledged. */
class GenSent {
  control: boolean = false;
  kind: i32 = 0;
  id: i64 = 0;
  offset: i64 = 0;
  length: i32 = 0;
  fin: boolean = false;
  lost: boolean = false;
}

/** One connection's streams and the model beside them. */
class GenSide {
  streams: QuicStreams;
  models: GenModel[] = [];
  flying: GenSent[] = [];
  /** Whether a frame failed the connection, which ends its run. */
  closed: boolean = false;

  constructor(pools: QuicStreamPools) {
    this.streams = new QuicStreams(n64(4), n64(3), n64(3), GEN_RING, n64(900));
    this.streams.share(pools);
    for (let k: i32 = 0; k < GEN_IDS; k++) {
      this.models.push(new GenModel());
    }
    this.begin();
  }

  /** The peer's transport parameters, which a connection starts from. */
  private begin(): void {
    this.streams.setPeerLimits(n64(1500), n64(400), n64(400), n64(400), n64(3), n64(3));
  }

  /** Ends the connection and starts the next one in the same slots, as a listener does. */
  again(): void {
    this.streams.reset();
    for (const model of this.models) {
      if (model.highest > 0 || model.written > 0) {
        model.clear();
      }
      model.final = -1;
    }
    while (this.flying.length > 0) {
      this.flying.pop();
    }
    this.closed = false;
    this.begin();
  }
}

/** A run: its generator, its trace, and how often each thing it is for happened. */
export class GenRun {
  /** A number every answer, event, byte and offset of the run went into. */
  trace: i64 = 1;
  /** The first thing that differed from the model, or empty. */
  wrong: string = "";
  bytesRead: i64 = 0;
  bytesSent: i64 = 0;
  private seed: i64;
  private into: u8[] = new Array<u8>(GEN_STREAM);
  private frame: u8[] = new Array<u8>(GEN_STREAM);
  gaps: i32 = 0;
  rewrites: i32 = 0;
  refused: i32 = 0;
  resets: i32 = 0;
  ends: i32 = 0;
  resent: i32 = 0;
  ackGaps: i32 = 0;
  /** The streams the end of the run delivered whole. */
  drained: i32 = 0;
  private orderly: i32;

  constructor(seed: i64) {
    this.seed = seed % (GEN_PRIME - 1) + 1;
    this.orderly = 0;
    // The first few values of neighbouring seeds are close: spend them.
    for (let k: i32 = 0; k < 4; k++) {
      this.pick(n32(2));
    }
    // How many frames in ten come next in order: from hardly any to all but one.
    this.orderly = this.pick(n32(10));
  }

  /** A number from 0 to `below - 1`. */
  private pick(below: i32): i32 {
    this.seed = (this.seed * 48271) % GEN_PRIME;
    return toI32((this.seed / 8) % toI64(below));
  }

  private note(value: i64): void {
    const v: i64 = value % GEN_PRIME;
    this.trace = (this.trace * 48271 + (v < 0 ? v + GEN_PRIME : v) + 1) % GEN_PRIME;
  }

  private differs(what: string): void {
    if (this.wrong.length === 0) {
      this.wrong = what;
    }
  }

  /** Puts where stream `id` stands into the trace. */
  private noteStream(side: GenSide, id: i64): void {
    const stream: QuicStream | null = side.streams.find(id);
    if (stream === null) {
      this.note(n64(-1));
      return;
    }
    this.note(stream.recvContiguous);
    this.note(stream.recvHighest);
    this.note(stream.recvRead);
    this.note(stream.recvLimit);
    this.note(toI64(stream.recvState));
    this.note(stream.sendBase);
    this.note(stream.sendNext);
    this.note(stream.sendEnd);
    this.note(toI64(stream.sendState));
  }

  /** A stream ID, mostly one the peer opens and near the ones in use, so that slots are reused. */
  private anyId(side: GenSide): i64 {
    const kind: i32 = this.pick(n32(8));
    const low: i32 = kind < 5 ? 0 : kind < 7 ? 2 : this.pick(n32(4));
    const over: i64 = low === 0 ? side.streams.peerBidiClosed : low === 2 ? side.streams.peerUniClosed : n64(0);
    const number: i32 = toI32(over) + this.pick(n32(1) + this.pick(n32(6)));
    return toI64((number * 4 + low) % GEN_IDS);
  }

  /** Whether `id`'s receive side is open on `side`, so the model speaks for it. */
  private receives(side: GenSide, id: i64): boolean {
    const stream: QuicStream | null = side.streams.find(id);
    return stream !== null && stream.recvState !== QUIC_RECV_NONE && stream.recvState < QUIC_RECV_RESET_RECVD;
  }

  /**
   * Whether a frame on `id` up to `end` breaks a limit, which ends the
   * connection: most of those are left out, so that a run gets deep.
   */
  private overLimit(side: GenSide, id: i64, end: i32): boolean {
    const s: QuicStreams = side.streams;
    const stream: QuicStream | null = s.find(id);
    const more: i64 = toI64(end - side.models[toI32(id)].highest);
    if (more > n64(0) && s.recvTotal + more > s.recvMaxData) {
      return true;
    }
    if (stream !== null) {
      return toI64(end) > stream.recvLimit && stream.recvState === QUIC_RECV_RECV;
    }
    return id % 2 === n64(1) || end > GEN_RING || id / 4 >= (quicStreamIsUni(id) ? s.peerUniLimit : s.peerBidiLimit);
  }

  /** One STREAM frame from the peer. */
  private arrive(side: GenSide): void {
    const id: i64 = this.anyId(side);
    const model: GenModel = side.models[toI32(id)];
    let offset: i32 = model.contiguous;
    let length: i32 = this.pick(n32(120));
    let fin: boolean = this.pick(n32(25)) === 0;
    if (this.pick(n32(10)) > this.orderly) {
      const shape: i32 = this.pick(n32(6));
      if (shape === 0) {
        // Just past the edge: a gap of one byte to a few.
        offset = offset + 1 + this.pick(n32(4));
      } else if (shape === 1) {
        offset = offset + this.pick(GEN_RING);
      } else if (shape === 2) {
        // All or part of it again.
        offset = offset - this.pick(offset + 1);
      } else if (shape === 3) {
        const back: i32 = this.pick(n32(40));
        offset = back < offset ? offset - back : 0;
      } else if (shape === 4) {
        offset = model.highest;
      } else {
        // Up to the stream's credit, and now and then one past it.
        const stream: QuicStream | null = side.streams.find(id);
        const limit: i32 = stream === null ? GEN_RING : toI32(stream.recvLimit);
        offset = limit > length ? limit - length : 0;
        length = length + (this.pick(n32(12)) === 0 ? 1 : 0);
      }
    }
    if (model.final >= 0 && this.pick(n32(40)) > 0) {
      // Past a known end is a FINAL_SIZE_ERROR: mostly stay inside it.
      if (offset > model.final) {
        offset = model.final;
      }
      if (offset + length >= model.final) {
        length = model.final - offset;
        fin = this.pick(n32(2)) === 0;
      } else {
        fin = false;
      }
    } else if (fin && offset + length < model.highest && this.pick(n32(20)) > 0) {
      fin = false;
    }
    if (offset + length > GEN_STREAM || (this.pick(n32(100)) > 0 && this.overLimit(side, id, offset + length))) {
      return;
    }
    // Other bytes than the last time the same offsets were sent, one frame in four.
    const twist: i32 = this.pick(n32(4)) === 0 ? 1 + this.pick(n32(255)) : 0;
    const from: i32 = this.pick(n32(9));
    for (let k: i32 = 0; k < length; k++) {
      this.frame[from + k] = toU8(((offset + k) * 31 + toI32(id) * 7 + twist) & 255);
    }
    side.streams.prime(n32(1200));
    const known: boolean = side.streams.find(id) !== null;
    const code: i64 = side.streams.onStream(id, toI64(offset), this.frame, from, length, fin);
    this.note(code);
    this.noteStream(side, id);
    if (code !== n64(0)) {
      side.closed = true;
      this.refused = this.refused + 1;
      return;
    }
    const open: QuicStream | null = side.streams.find(id);
    if (open === null || !this.receives(side, id)) {
      if (known && open === null) {
        this.differs("a STREAM frame freed a stream");
      }
      return;
    }
    if (offset > model.contiguous && length > 0) {
      this.gaps = this.gaps + 1;
    }
    for (let k: i32 = 0; k < length; k++) {
      const at: i32 = offset + k;
      // What is contiguous is the application's: a later copy never changes it.
      if (at >= model.contiguous) {
        if (model.have[at] !== 0 && model.data[at] !== this.frame[from + k]) {
          this.rewrites = this.rewrites + 1;
        }
        model.data[at] = this.frame[from + k];
        model.have[at] = 1;
      }
    }
    while (model.contiguous < GEN_STREAM && model.have[model.contiguous] !== 0) {
      model.contiguous = model.contiguous + 1;
    }
    if (offset + length > model.highest) {
      model.highest = offset + length;
    }
    if (fin) {
      model.final = offset + length;
    }
    if (open.recvContiguous !== toI64(model.contiguous)) {
      this.differs(`stream ${id} is contiguous to ${open.recvContiguous}, the model to ${model.contiguous}`);
    }
  }

  /** One read by the application, of any length. */
  private take(side: GenSide): void {
    const id: i64 = this.anyId(side);
    const model: GenModel = side.models[toI32(id)];
    const length: i32 = this.pick(n32(4)) === 0 ? this.pick(n32(12)) : this.pick(n32(300));
    const speaks: boolean = this.receives(side, id);
    const got: i32 = side.streams.read(id, this.into, n32(0), length);
    this.note(toI64(got));
    this.noteStream(side, id);
    if (got === QUIC_STREAM_ERR_RESET) {
      this.resets = this.resets + 1;
    }
    if (!speaks) {
      return;
    }
    const ready: i32 = model.contiguous - model.read;
    const most: i32 = length < ready ? length : ready;
    if (got === QUIC_STREAM_END) {
      this.ends = this.ends + 1;
      if (model.final !== model.read) {
        this.differs(`stream ${id} ended at ${model.read}`);
      }
      return;
    }
    if (got !== most) {
      this.differs(`stream ${id} read ${got} bytes, the model ${most}`);
      return;
    }
    for (let k: i32 = 0; k < got; k++) {
      this.note(toI64(this.into[k]));
      if (this.into[k] !== model.data[model.read + k]) {
        this.differs(`stream ${id} read another byte at ${model.read + k}`);
      }
    }
    model.read = model.read + got;
    this.bytesRead = this.bytesRead + toI64(got);
  }

  /** RESET_STREAM from the peer, at the size seen so far, the known one, or a wrong one. */
  private abandon(side: GenSide): void {
    const id: i64 = this.anyId(side);
    const model: GenModel = side.models[toI32(id)];
    let size: i32 = model.final >= 0 ? model.final : model.highest + this.pick(n32(3)) * this.pick(n32(20));
    if (this.pick(n32(30)) === 0) {
      size = size > 0 ? size - 1 : 1;
    }
    const code: i64 = side.streams.onReset(id, n64(9), toI64(size));
    this.note(code);
    this.noteStream(side, id);
    if (code !== n64(0)) {
      side.closed = true;
      this.refused = this.refused + 1;
    }
  }

  /** The application writes to a stream that sends. */
  private put(side: GenSide): void {
    const id: i64 = this.anyId(side);
    const model: GenModel = side.models[toI32(id)];
    const length: i32 = this.pick(n32(200));
    if (model.written + length > GEN_STREAM) {
      return;
    }
    const salt: i32 = this.pick(n32(256));
    for (let k: i32 = 0; k < length; k++) {
      this.frame[k] = toU8((k * 13 + salt) & 255);
    }
    const took: i32 = side.streams.write(id, this.frame, n32(0), length, this.pick(n32(20)) === 0);
    this.note(toI64(took));
    this.noteStream(side, id);
    for (let k: i32 = 0; k < took; k++) {
      model.sent[model.written + k] = this.frame[k];
    }
    if (took > 0) {
      model.written = model.written + took;
    }
  }

  /** A packet of control frames and chunks, its bytes checked against what was written. */
  private send(side: GenSide): void {
    const end: i32 = 40 + this.pick(n32(400));
    const packet: u8[] = this.into;
    let at: i32 = 0;
    while (true) {
      const next: i32 = side.streams.putNextControl(packet, at, end);
      if (next <= at) {
        break;
      }
      at = next;
      const sent = new GenSent();
      sent.control = true;
      sent.kind = side.streams.lastKind;
      sent.id = side.streams.lastValue;
      this.note(toI64(sent.kind));
      this.note(sent.id);
      side.flying.push(sent);
    }
    side.streams.beginPacket();
    while (true) {
      const next: i32 = side.streams.putNextChunk(packet, at, end);
      if (next <= at) {
        break;
      }
      at = next;
      const sent = new GenSent();
      sent.id = side.streams.lastId;
      sent.offset = side.streams.lastOffset;
      sent.length = side.streams.lastLength;
      sent.fin = side.streams.lastFin;
      side.flying.push(sent);
      this.note(sent.id);
      this.note(sent.offset);
      this.note(toI64(sent.length));
      this.note(sent.fin ? n64(1) : n64(0));
      this.bytesSent = this.bytesSent + toI64(sent.length);
      const model: GenModel = side.models[toI32(sent.id)];
      const start: i32 = toI32(sent.offset);
      if (start + sent.length > model.written) {
        this.differs(`stream ${sent.id} sent past what was written`);
        return;
      }
      for (let k: i32 = 0; k < sent.length; k++) {
        if (packet[next - sent.length + k] !== model.sent[start + k]) {
          this.differs(`stream ${sent.id} sent another byte at ${start + k}`);
        }
      }
    }
  }

  /** Reports `sent` lost. */
  private lost(side: GenSide, sent: GenSent): void {
    sent.lost = true;
    this.resent = this.resent + 1;
    if (sent.control) {
      side.streams.controlLost(sent.kind, sent.id);
    } else {
      side.streams.chunkLost(sent.id, sent.offset, sent.length, sent.fin);
    }
  }

  /** Reports `sent` acknowledged, to the streams and to the model. */
  private arrived(side: GenSide, sent: GenSent): void {
    if (sent.control) {
      side.streams.controlAcked(sent.kind, sent.id);
      return;
    }
    const stream: QuicStream | null = side.streams.find(sent.id);
    if (stream !== null && sent.offset > stream.sendBase && sent.length > 0) {
      this.ackGaps = this.ackGaps + 1;
    }
    const owed: boolean = stream !== null && stream.sendState < QUIC_SEND_DATA_RECVD;
    side.streams.chunkAcked(sent.id, sent.offset, sent.length, sent.fin);
    if (owed) {
      this.acknowledge(side, sent);
    }
  }

  /** What a sent frame came to: acknowledged, or lost and perhaps acknowledged later. */
  private settle(side: GenSide): void {
    const count: i32 = toI32(side.flying.length);
    if (count === 0) {
      return;
    }
    // The oldest one, as a peer that loses nothing has it, or any.
    const at: i32 = this.pick(n32(10)) <= this.orderly ? 0 : this.pick(count);
    const sent: GenSent = side.flying[at];
    const lose: boolean = !sent.lost && this.pick(n32(14)) > this.orderly + 3;
    if (lose) {
      this.lost(side, sent);
    } else {
      this.arrived(side, sent);
      side.flying[at] = side.flying[count - 1];
      side.flying.pop();
    }
    if (!sent.control) {
      this.noteStream(side, sent.id);
    }
  }

  /** The model's side of an acknowledgement: no byte the peer still lacks may leave the buffer. */
  private acknowledge(side: GenSide, sent: GenSent): void {
    const model: GenModel = side.models[toI32(sent.id)];
    for (let k: i32 = 0; k < sent.length; k++) {
      model.acked[toI32(sent.offset) + k] = 1;
    }
    while (model.ackedTo < GEN_STREAM && model.acked[model.ackedTo] !== 0) {
      model.ackedTo = model.ackedTo + 1;
    }
    const stream: QuicStream | null = side.streams.find(sent.id);
    if (stream !== null && stream.sendBase !== toI64(model.ackedTo)) {
      this.differs(`stream ${sent.id} is acknowledged to ${stream.sendBase}, the model to ${model.ackedTo}`);
    }
  }

  /** The rarer things: credit, events, STOP_SENDING each way, and streams this side opens or resets. */
  private sundry(side: GenSide): void {
    const s: QuicStreams = side.streams;
    const what: i32 = this.pick(n32(12));
    const id: i64 = this.anyId(side);
    if (what < 4) {
      s.onMaxData(s.sendMaxData + toI64(this.pick(n32(600))));
    } else if (what < 7) {
      const stream: QuicStream | null = s.find(id);
      if (stream !== null && stream.sendLimit > n64(0)) {
        this.note(s.onMaxStreamData(id, stream.sendLimit + toI64(this.pick(n32(500)))));
      }
    } else if (what < 9) {
      this.note(s.open(this.pick(n32(2)) === 0));
    } else if (this.pick(n32(6)) === 0) {
      const stream: QuicStream | null = s.find(id);
      if (stream === null) {
        return;
      }
      if (what === 9) {
        this.note(toI64(s.resetStream(id, n64(5))));
      } else if (what === 10) {
        this.note(toI64(s.stopSending(id, n64(6))));
      } else if (stream.sendLimit > n64(0) || !quicStreamIsUni(id)) {
        this.note(s.onStopSending(id, n64(7)));
      }
      this.noteStream(side, id);
    }
  }

  /** One step of `side`. */
  private step(side: GenSide): void {
    const what: i32 = this.pick(n32(20));
    if (what < 7) {
      this.arrive(side);
    } else if (what < 11) {
      this.take(side);
    } else if (what < 13) {
      this.put(side);
    } else if (what < 15) {
      this.send(side);
    } else if (what < 18) {
      this.settle(side);
    } else if (what < 19) {
      this.sundry(side);
    } else if (this.pick(n32(12)) === 0) {
      this.abandon(side);
    } else {
      this.note(side.streams.nextEvent());
    }
  }

  /**
   * The end of a run: every stream that still sends is finished and given all
   * the credit it needs, and frames go out until none is owed. One reported
   * lost is never acknowledged after all, so its bytes count only if they are
   * sent again. Each of those streams must then have every byte it was given
   * acknowledged, and be in Data Recvd or gone.
   */
  private drain(side: GenSide): void {
    const s: QuicStreams = side.streams;
    const owed: i64[] = [];
    s.onMaxData(s.sendMaxData + toI64(GEN_IDS * GEN_STREAM));
    for (let k: i32 = 0; k < GEN_IDS; k++) {
      const id: i64 = toI64(k);
      const stream: QuicStream | null = s.find(id);
      if (stream !== null && stream.sendState < QUIC_SEND_DATA_RECVD && stream.stopCode < n64(0)) {
        owed.push(id);
        s.write(id, this.frame, n32(0), n32(0), true);
        s.onMaxStreamData(id, toI64(GEN_STREAM));
      }
    }
    for (let round: i32 = 0; round < GEN_ROUNDS && (round === 0 || side.flying.length > 0); round++) {
      while (side.flying.length > 0) {
        const sent: GenSent = side.flying[side.flying.length - 1];
        side.flying.pop();
        if (!sent.lost && this.pick(n32(3)) === 0) {
          this.lost(side, sent);
        } else if (!sent.lost) {
          this.arrived(side, sent);
        }
      }
      this.send(side);
    }
    for (const id of owed) {
      const model: GenModel = side.models[toI32(id)];
      const stream: QuicStream | null = s.find(id);
      this.noteStream(side, id);
      if (model.ackedTo !== model.written) {
        this.differs(`stream ${id} delivered ${model.ackedTo} of ${model.written} bytes`);
      } else if (stream !== null && stream.sendState !== QUIC_SEND_DATA_RECVD) {
        this.differs(`stream ${id} delivered every byte and is in state ${stream.sendState}`);
      }
      this.drained = this.drained + 1;
    }
  }

  /** `steps` steps over two connections that lend each other their buffers; one that fails is started again. */
  run(steps: i32): void {
    const pools = new QuicStreamPools(GEN_RING, n32(10), n32(2));
    const one = new GenSide(pools);
    const two = new GenSide(pools);
    for (let k: i32 = 0; k < steps && this.wrong.length === 0; k++) {
      const side: GenSide = this.pick(n32(2)) === 0 ? one : two;
      this.step(side);
      if (side.closed || this.pick(n32(400)) === 0) {
        side.again();
      }
    }
    if (this.wrong.length === 0) {
      this.drain(one);
      this.drain(two);
    }
    one.streams.reset();
    two.streams.reset();
    if (this.wrong.length === 0 && pools.lent() !== n32(0)) {
      this.wrong = "a buffer was never given back";
    }
  }
}

/** Every check of this file. */
export const generatedChecks = (t: Suite): void => {
  let wrong: string = "";
  let gaps: i32 = 0;
  let rewrites: i32 = 0;
  let refused: i32 = 0;
  let resets: i32 = 0;
  let ends: i32 = 0;
  let resent: i32 = 0;
  let ackGaps: i32 = 0;
  let drained: i32 = 0;
  for (let seed: i32 = 1; seed <= 300 && wrong.length === 0; seed++) {
    const run = new GenRun(toI64(seed));
    run.run(n32(1500));
    if (run.wrong.length > 0) {
      wrong = `seed ${seed}: ${run.wrong}`;
    }
    gaps = gaps + run.gaps;
    rewrites = rewrites + run.rewrites;
    refused = refused + run.refused;
    resets = resets + run.resets;
    ends = ends + run.ends;
    resent = resent + run.resent;
    ackGaps = ackGaps + run.ackGaps;
    drained = drained + run.drained;
  }
  t.eqStr("300 generated runs read and send exactly what the model does, and end with every byte delivered", wrong, "");
  t.ok(
    "and each reached what it is for: gaps, rewritten bytes, refusals, resets, ends, losses, late acknowledgements, streams delivered whole",
    gaps > 1000 && rewrites > 1000 && refused > 100 && resets > 100 && ends > 100 && resent > 1000 && ackGaps > 1000 && drained > 1000
  );
};
