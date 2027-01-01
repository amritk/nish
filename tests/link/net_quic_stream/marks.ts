// The bitmaps beside a stream's two buffers: a stream whose bytes arrive and
// are acknowledged in order never reads, sets or clears a bit of them, a byte
// past a gap sets its own, and filling the gap clears them again, whichever lap
// of the ring it falls in. Driven on `QuicStreams` directly, as `nish/net/quic`
// drives it.
import { Suite } from "nish/testing";
import { QuicStream, QuicStreams } from "nish/net/quic-stream";
import { n32, n64 } from "../net_quic_frame/typed";
import { nqText } from "./common";
import { bytesOf } from "../crypto_x509/hex";

/** A table of four streams each way with 1,024-byte buffers. */
const marksTable = (): QuicStreams => {
  const s = new QuicStreams(n64(4), n64(0), n64(0), n32(1024), n64(65536));
  s.setPeerLimits(n64(65536), n64(65536), n64(65536), n64(65536), n64(4), n64(0));
  return s;
};

/** Stream 0 of `s`, which the check has opened. */
const marksStream = (s: QuicStreams): QuicStream => {
  const found: QuicStream | null = s.find(n64(0));
  if (found === null) {
    panic("marks: stream 0 is not open");
  }
  return found;
};

/** How many bits of `bits` are set. */
const bitsSet = (bits: u8[]): i32 => {
  let count: i32 = 0;
  for (const byte of bits) {
    for (let bit: i32 = 0; bit < 8; bit++) {
      count = count + ((toI32(byte) >> bit) & 1);
    }
  }
  return count;
};

/** Gives stream 0 of `s` the bytes `[from, to)` of `data` in one frame. */
const arrive = (s: QuicStreams, data: u8[], from: i32, to: i32): void => {
  s.prime(n32(1200));
  s.onStream(n64(0), toI64(from), data, from, to - from, false);
};

/** Whether the next `count` bytes stream 0 of `s` reads are `data`'s from `from` on. */
const readsNext = (s: QuicStreams, data: u8[], from: i32, count: i32): boolean => {
  const into: u8[] = new Array<u8>(count);
  if (s.read(n64(0), into, n32(0), count) !== count) {
    return false;
  }
  for (let k: i32 = 0; k < count; k++) {
    if (into[k] !== data[from + k]) {
      return false;
    }
  }
  return true;
};

/** Writes `data[from, to)` on stream 0 of `s` and sends it in packets nothing reads. */
const sendOut = (s: QuicStreams, data: u8[], from: i32, to: i32): boolean => {
  const packet: u8[] = new Array<u8>(1200);
  const took: i32 = s.write(n64(0), data, from, to - from, false);
  s.beginPacket();
  while (s.putNextChunk(packet, n32(0), n32(1200)) > 0) {
    s.beginPacket();
  }
  return took === to - from;
};

/** Receiving: no bit while in order, round the ring's end too, then a gap on the second lap. */
const receiveMarks = (t: Suite): void => {
  const s = marksTable();
  const data: u8[] = bytesOf(nqText(n32(3000)));
  arrive(s, data, n32(0), n32(700));
  const stream: QuicStream = marksStream(s);
  t.ok("700 bytes received in order and unread set no bit of the bitmap", stream.recvContiguous === n64(700) && bitsSet(stream.recvHave) === n32(0));
  const first: boolean = readsNext(s, data, n32(0), n32(700));
  // A duplicate reaching past the contiguous end, then a frame round the ring's end.
  arrive(s, data, n32(650), n32(900));
  arrive(s, data, n32(900), n32(1300));
  t.ok("an overlapping frame and one round the ring's end set none either", first && stream.recvContiguous === n64(1300) && bitsSet(stream.recvHave) === n32(0));
  arrive(s, data, n32(1400), n32(1500));
  t.ok("a frame past a missing one holds the contiguous end and marks its own 100 bytes", stream.recvContiguous === n64(1300) && bitsSet(stream.recvHave) === n32(100));
  arrive(s, data, n32(1300), n32(1400));
  t.ok("the missing frame moves the contiguous end over both and clears the marks before anything is read", stream.recvContiguous === n64(1500) && bitsSet(stream.recvHave) === n32(0));
  t.ok("the 800 bytes read back are the ones sent, the gap's included", readsNext(s, data, n32(700), n32(800)));
  arrive(s, data, n32(2100), n32(2200));
  arrive(s, data, n32(1500), n32(2100));
  t.ok("a second gap, on the next lap, is filled the same way", stream.recvContiguous === n64(2200) && readsNext(s, data, n32(1500), n32(700)) && bitsSet(stream.recvHave) === n32(0));
};

/** Acknowledgements: no bit read while in order, then a chunk acknowledged past one still owed. */
const ackMarks = (t: Suite): void => {
  const data: u8[] = bytesOf(nqText(n32(3000)));
  const s = marksTable();
  arrive(s, data, n32(0), n32(10));
  const wrote: boolean = sendOut(s, data, n32(0), n32(900));
  const stream: QuicStream = marksStream(s);
  // Marks nobody set: a base that read them would run on over bytes still owed.
  stream.sendAcked.fill(255);
  s.chunkAcked(n64(0), n64(0), n32(300), false);
  t.ok("acknowledged in order, the send base moves over the chunk and reads no bit past it", wrote && stream.sendBase === n64(300));
  stream.sendAcked.fill(0);
  s.chunkAcked(n64(0), n64(600), n32(300), false);
  t.ok("a chunk acknowledged past one still owed holds the base and marks its own 300 bytes", stream.sendBase === n64(300) && bitsSet(stream.sendAcked) === n32(300));
  s.chunkAcked(n64(0), n64(300), n32(300), false);
  t.ok("the owed chunk moves the base over both and clears their bits", stream.sendBase === n64(900) && bitsSet(stream.sendAcked) === n32(0));
  const more: boolean = sendOut(s, data, n32(900), n32(1700));
  s.chunkAcked(n64(0), n64(1300), n32(400), false);
  s.chunkAcked(n64(0), n64(900), n32(400), false);
  t.ok("the same again round the ring's end", more && stream.sendBase === n64(1700) && bitsSet(stream.sendAcked) === n32(0));
};

/** A lost range whose start was acknowledged meanwhile goes again without those bytes. */
const resentMarks = (t: Suite): void => {
  const data: u8[] = bytesOf(nqText(n32(3000)));
  const s = marksTable();
  arrive(s, data, n32(0), n32(10));
  const wrote: boolean = sendOut(s, data, n32(0), n32(900));
  s.chunkAcked(n64(0), n64(300), n32(300), false);
  s.chunkLost(n64(0), n64(300), n32(600), false);
  s.beginPacket();
  const packet: u8[] = new Array<u8>(1200);
  const end: i32 = s.putNextChunk(packet, n32(0), n32(1200));
  const only: boolean = end > 300 && end < 320;
  let same: boolean = only;
  for (let k: i32 = 0; only && k < 300; k++) {
    same = same && packet[end - 300 + k] === data[600 + k];
  }
  t.ok("of 600 lost bytes, 300 since acknowledged past a gap, only the other 300 go again", wrote && same);
};

/**
 * A slot and its buffers used again start in order, whatever the stream before
 * them saw. The stream before leaves set bits in both bitmaps, and the pool
 * lends either one to either side.
 */
const reopenedMarks = (t: Suite): void => {
  const s = marksTable();
  const data: u8[] = bytesOf(nqText(n32(900)));
  arrive(s, data, n32(700), n32(800));
  const wrote: boolean = sendOut(s, data, n32(0), n32(900));
  s.chunkAcked(n64(0), n64(600), n32(300), false);
  const before: QuicStream = marksStream(s);
  const left: boolean = wrote && bitsSet(before.recvHave) === n32(100) && bitsSet(before.sendAcked) === n32(300);
  s.reset();
  s.setPeerLimits(n64(65536), n64(65536), n64(65536), n64(65536), n64(4), n64(0));
  arrive(s, data, n32(0), n32(200));
  const again: boolean = sendOut(s, data, n32(0), n32(900));
  const stream: QuicStream = marksStream(s);
  t.ok("both gaps leave bits set, and after a reset the next stream in the slot starts in order", left && again && stream.recvContiguous === n64(200));
  t.ok("the buffers it borrows carry no bit of the stream before", bitsSet(stream.recvHave) === n32(0) && bitsSet(stream.sendAcked) === n32(0));
  // A mark left over at 700 would run the contiguous end on over bytes never received.
  arrive(s, data, n32(690), n32(700));
  arrive(s, data, n32(200), n32(690));
  t.ok("so a gap filled up to those marks makes no byte readable that never came", stream.recvContiguous === n64(700));
  s.chunkAcked(n64(0), n64(590), n32(10), false);
  s.chunkAcked(n64(0), n64(0), n32(590), false);
  t.ok("nor does the send base pass a byte nobody acknowledged", stream.sendBase === n64(600));
  // The stream before reached 900: a mark under that which this one never set must not be read.
  stream.sendAcked.fill(255);
  s.chunkAcked(n64(0), n64(600), n32(100), false);
  t.ok("nor does it look for marks as far as the stream before had them", stream.sendBase === n64(700));
};

/** The same for a sending side the peer stops: its buffer goes back with the marks cleared. */
const stoppedMarks = (t: Suite): void => {
  const s = marksTable();
  const data: u8[] = bytesOf(nqText(n32(900)));
  arrive(s, data, n32(0), n32(10));
  const wrote: boolean = sendOut(s, data, n32(0), n32(900));
  s.chunkAcked(n64(0), n64(600), n32(300), false);
  const stream: QuicStream = marksStream(s);
  const bits: u8[] = stream.sendAcked;
  const marked: boolean = wrote && bitsSet(bits) === n32(300);
  s.onStopSending(n64(0), n64(0));
  t.ok("a STOP_SENDING gives the send buffer back with its bitmap zeroed", marked && stream.sendAcked !== bits && bitsSet(bits) === n32(0));
};

/** Where `farMarks` starts a stream: 500 bytes before 2^32, so its gaps lie across it. */
const FAR: i64 = 4294967296 - 500;

/**
 * Both bitmaps on a stream that has carried almost 2^32 bytes, where an offset
 * no longer fits 32 bits. It is put there by its own fields, as that many bytes
 * in order leave it.
 */
const farMarks = (t: Suite): void => {
  const s = marksTable();
  const data: u8[] = bytesOf(nqText(n32(3000)));
  s.prime(n32(1200));
  s.onStream(n64(0), n64(0), data, n32(0), n32(0), false);
  const stream: QuicStream = marksStream(s);
  s.recvTotal = FAR;
  s.recvMaxData = FAR + n64(65536);
  stream.recvRead = FAR;
  stream.recvContiguous = FAR;
  stream.recvHighest = FAR;
  stream.recvLimit = FAR + n64(1024);
  s.onStream(n64(0), FAR + n64(600), data, n32(600), n32(300), false);
  const held: boolean = stream.recvContiguous === FAR && bitsSet(stream.recvHave) === n32(300);
  s.onStream(n64(0), FAR, data, n32(0), n32(600), false);
  t.ok("a gap across offset 2^32 holds the contiguous end, and filling it moves the end over both", held && stream.recvContiguous === FAR + n64(900) && bitsSet(stream.recvHave) === n32(0));
  t.ok("the 900 bytes read back there are the ones sent", readsNext(s, data, n32(0), n32(900)));

  s.onMaxData(FAR + n64(65536));
  s.onMaxStreamData(n64(0), FAR + n64(65536));
  stream.sendBase = FAR;
  stream.sendNext = FAR;
  stream.sendEnd = FAR;
  const wrote: boolean = sendOut(s, data, n32(0), n32(900));
  s.chunkAcked(n64(0), FAR + n64(300), n32(300), false);
  const owed: boolean = wrote && stream.sendBase === FAR && bitsSet(stream.sendAcked) === n32(300);
  s.chunkLost(n64(0), FAR + n64(300), n32(600), false);
  const packet: u8[] = new Array<u8>(1200);
  s.beginPacket();
  const end: i32 = s.putNextChunk(packet, n32(0), n32(1200));
  let same: boolean = end > 300 && s.lastOffset === FAR + n64(600) && s.lastLength === n32(300);
  for (let k: i32 = 0; same && k < 300; k++) {
    same = packet[end - 300 + k] === data[600 + k];
  }
  t.ok("a chunk acknowledged across 2^32 past one still owed is not sent again with the lost bytes after it", owed && same);
  s.chunkAcked(n64(0), FAR + n64(600), n32(300), false);
  s.chunkAcked(n64(0), FAR, n32(300), false);
  t.ok("the owed chunk moves the send base over all three", stream.sendBase === FAR + n64(900) && bitsSet(stream.sendAcked) === n32(0));
};

/** Every check of this file. */
export const marksChecks = (t: Suite): void => {
  receiveMarks(t);
  ackMarks(t);
  resentMarks(t);
  stoppedMarks(t);
  reopenedMarks(t);
  farMarks(t);
};
