// udpSendBatch and udpRecvBatch in `nish:net`, with the program as its own
// peer on every platform. One batch of six datagrams of mixed lengths goes to
// two receivers and is read back one by one; 200 datagrams from two senders
// come back in one receive with every length and sender checked, then Err(11)
// with nothing waiting; a datagram longer than the stride is cut to it. Every
// refused argument answers Err(22) with nothing sent, the bad element last so
// the ones before it would have gone out had a range been checked late, and
// every refused receive takes nothing from a socket with a datagram waiting;
// n == 0 answers Ok(0). An n past 1,024 is clamped rather than refused: a
// receive's buffers are checked against 1,024, and a send of 1,100 answers
// Ok(1024) after sixteen chunks. A message the kernel refuses answers its
// errno when it is the first, and otherwise the count before it, at a chunk's
// start and in its middle.
const RECORD: i32 = 18;

/** `Ok(n)` as `ok n` and `Err(e)` as `err e`. */
const show = (r: Result<i32, i32>): string => {
  if (r.isOk()) {
    return `ok ${r.value}`;
  }
  return `err ${r.error}`;
};

/** One datagram, waiting for it to arrive; its length. */
const receive = (fd: i32, buf: u8[], from: u8[], meta: i32[]): i32 => {
  let n = udpRecvFrom(fd, buf, 0, buf.length, from, meta);
  while (n === -11) {
    n = udpRecvFrom(fd, buf, 0, buf.length, from, meta);
  }
  return n;
};

/** The port in an 18-byte address record. */
const portOf = (from: readonly u8[], at: i32): i32 => {
  if (at < 0 || at > from.length - RECORD) {
    return -1;
  }
  return (toI32(from[at + 16]) << 8) | toI32(from[at + 17]);
};

/** Two address records, `first` at 0 and `second` at 18. */
const twoAddresses = (first: i32, second: i32): u8[] => {
  const one: u8[] = new Array<u8>(RECORD);
  const two: u8[] = new Array<u8>(RECORD);
  netAddress(one, "127.0.0.1", first);
  netAddress(two, "127.0.0.1", second);
  const both: u8[] = new Array<u8>(36);
  both.set(one, 0);
  both.set(two, RECORD);
  return both;
};

/** Reads a datagram from `fd` for every message whose index has `parity`, each checked against its range of `data` and its sender. */
const readBack = (fd: i32, from: i32, data: readonly u8[], offs: readonly i32[], lens: readonly i32[], parity: i32): string => {
  const buf: u8[] = new Array<u8>(16);
  const sender: u8[] = new Array<u8>(RECORD);
  const meta: i32[] = [0, 0];
  const line: string[] = [];
  for (let i = 0; i < offs.length && i < lens.length; i++) {
    if (i % 2 === parity) {
      const want = lens[i];
      const off = offs[i];
      const n = receive(fd, buf, sender, meta);
      let intact = n === want && portOf(sender, 0) === from;
      for (let j = 0; intact && j < n && j < buf.length; j++) {
        const at = off + j;
        intact = at >= 0 && at < data.length && buf[j] === data[at];
      }
      line.push(`${n}${intact ? "" : "!"}`);
    }
  }
  return line.join(" ");
};

export const main = (): number => {
  const a = udpBind("127.0.0.1", 0, 0);
  const b = udpBind("127.0.0.1", 0, 0);
  const c = udpBind("127.0.0.1", 0, 0);
  const addrs = twoAddresses(netLocalPort(b), netLocalPort(c));

  // Six messages, alternately to b and c, with six different lengths.
  const data: u8[] = new Array<u8>(22);
  for (let i = 0; i < 22; i++) {
    data[i] = toU8(i + 1);
  }
  const offs: i32[] = [0, 3, 8, 9, 16, 18];
  const lens: i32[] = [3, 5, 1, 7, 2, 4];
  const to: i32[] = [0, RECORD, 0, RECORD, 0, RECORD];
  const segs: i32[] = [0, 0, 0, 0, 0, 0];
  console.log(`send ${show(udpSendBatch(a, data, offs, lens, addrs, to, segs, segs, 6))}`);
  console.log(`b ${readBack(b, netLocalPort(a), data, offs, lens, 0)}`);
  console.log(`c ${readBack(c, netLocalPort(a), data, offs, lens, 1)}`);

  // 200 datagrams to b, the even ones from a and the odd ones from c, each
  // of length i % 9 + 1 and starting with i.
  const one: u8[] = new Array<u8>(9);
  const toB: u8[] = new Array<u8>(RECORD);
  netAddress(toB, "127.0.0.1", netLocalPort(b));
  for (let i = 0; i < 200; i++) {
    one[0] = toU8(i);
    udpSendTo(i % 2 === 0 ? a : c, one, 0, i % 9 + 1, toB, 0, 0);
  }
  const stride: i32 = 16;
  const many: u8[] = new Array<u8>(200 * stride);
  const got: i32[] = new Array<i32>(200);
  const from: u8[] = new Array<u8>(200 * RECORD);
  const seen: boolean[] = new Array<boolean>(200);
  let total = 0;
  let calls = 0;
  let intact = true;
  while (total < 200 && intact) {
    const r = udpRecvBatch(b, many, stride, 200, got, from);
    calls++;
    if (r.isOk()) {
      for (let k = 0; k < r.value && k < got.length && k < 200; k++) {
        const i = toI32(many[k * stride]);
        const sender = i % 2 === 0 ? netLocalPort(a) : netLocalPort(c);
        intact = intact && i < seen.length && !seen[i] && got[k] === i % 9 + 1 && portOf(from, k * RECORD) === sender;
        if (i < seen.length) {
          seen[i] = true;
        }
      }
      total += r.value;
    } else {
      intact = r.error === 11;
    }
  }
  console.log(`200 back ${total === 200 && intact} in one call ${calls === 1}`);
  console.log(`empty ${show(udpRecvBatch(b, many, stride, 200, got, from))}`);

  // A ten-byte datagram read with a stride of four.
  const ten: u8[] = [9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
  udpSendTo(a, ten, 0, 10, toB, 0, 0);
  let cut = udpRecvBatch(b, many, 4, 1, got, from);
  while (cut.isErr() && cut.error === 11) {
    cut = udpRecvBatch(b, many, 4, 1, got, from);
  }
  console.log(`cut ${show(cut)} ${got[0]} ${many[0]} ${many[3]} ${many[4]}`);

  // Every refused argument, the bad element the last of two.
  const two: i32[] = [0, 3];
  const twoLens: i32[] = [3, 3];
  const twoTo: i32[] = [0, RECORD];
  const twoSegs: i32[] = [0, 0];
  const short: i32[] = [0];
  console.log(show(udpSendBatch(a, data, two, twoLens, addrs, twoTo, twoSegs, twoSegs, -1)));
  console.log(show(udpSendBatch(a, data, short, twoLens, addrs, twoTo, twoSegs, twoSegs, 2)));
  console.log(show(udpSendBatch(a, data, two, short, addrs, twoTo, twoSegs, twoSegs, 2)));
  console.log(show(udpSendBatch(a, data, two, twoLens, addrs, short, twoSegs, twoSegs, 2)));
  console.log(show(udpSendBatch(a, data, two, twoLens, addrs, twoTo, short, twoSegs, 2)));
  console.log(show(udpSendBatch(a, data, [0, -1], twoLens, addrs, twoTo, twoSegs, twoSegs, 2)));
  console.log(show(udpSendBatch(a, data, two, [3, -1], addrs, twoTo, twoSegs, twoSegs, 2)));
  console.log(show(udpSendBatch(a, data, two, [3, 20], addrs, twoTo, twoSegs, twoSegs, 2)));
  console.log(show(udpSendBatch(a, data, two, twoLens, addrs, [0, -1], twoSegs, twoSegs, 2)));
  console.log(show(udpSendBatch(a, data, two, twoLens, addrs, [0, RECORD + 1], twoSegs, twoSegs, 2)));
  console.log(show(udpSendBatch(a, data, two, twoLens, addrs, twoTo, [0, -1], twoSegs, 2)));
  console.log(show(udpSendBatch(a, data, two, twoLens, addrs, twoTo, [0, 65536], twoSegs, 2)));
  console.log(show(udpSendBatch(a, data, two, twoLens, addrs, twoTo, twoSegs, short, 2)));
  console.log(show(udpSendBatch(a, data, two, twoLens, addrs, twoTo, twoSegs, [0, -1], 2)));
  console.log(show(udpSendBatch(a, data, two, twoLens, addrs, twoTo, twoSegs, [0, 4], 2)));
  console.log(`nothing sent ${show(udpRecvBatch(b, many, stride, 2, got, from))} ${show(udpRecvBatch(c, many, stride, 2, got, from))}`);

  // Every refused receive with a five-byte datagram waiting, which a
  // loopback send queues before it returns; it is still there afterwards.
  udpSendTo(a, ten, 0, 5, toB, 0, 0);
  console.log(show(udpRecvBatch(b, many, stride, -1, got, from)));
  console.log(show(udpRecvBatch(b, many, -1, 2, got, from)));
  console.log(show(udpRecvBatch(b, many, 0, 2, got, from)));
  console.log(show(udpRecvBatch(b, many, stride, 201, got, from)));
  console.log(show(udpRecvBatch(b, many, 1073741824, 4, got, from)));
  console.log(show(udpRecvBatch(b, many, stride, 2, short, from)));
  console.log(show(udpRecvBatch(b, many, stride, 2, got, toB)));
  console.log(`nothing taken ${show(udpRecvBatch(b, many, stride, 2, got, from))} ${got[0]}`);

  // n == 0 makes no call, and n past 1,024 is clamped, not refused.
  const empty: u8[] = [];
  const none: i32[] = [];
  console.log(`zero ${show(udpSendBatch(a, empty, none, none, empty, none, none, none, 0))} ${show(udpRecvBatch(b, empty, 0, 0, none, empty))}`);
  const wide: u8[] = new Array<u8>(1024);
  const narrow: u8[] = new Array<u8>(1023);
  const wideLens: i32[] = new Array<i32>(1024);
  const wideFrom: u8[] = new Array<u8>(1024 * RECORD);
  console.log(`clamped ${show(udpRecvBatch(b, wide, 1, 2000, wideLens, wideFrom))} ${show(udpRecvBatch(b, narrow, 1, 2000, wideLens, wideFrom))}`);

  // 1,100 one-byte messages to d go as 1,024, sixteen chunks of 64; d reads
  // none of them, and what its buffer cannot hold is dropped.
  const d = udpBind("127.0.0.1", 0, 0);
  const toD: u8[] = new Array<u8>(RECORD);
  const v6: u8[] = new Array<u8>(RECORD);
  netAddress(toD, "127.0.0.1", netLocalPort(d));
  netAddress(v6, "::1", netLocalPort(d));
  const zeros: readonly i32[] = new Array<i32>(1100);
  const ones: i32[] = new Array<i32>(1100);
  for (let i = 0; i < 1100; i++) {
    ones[i] = 1;
  }
  console.log(`send clamped ${show(udpSendBatch(a, data, zeros, ones, toD, zeros, zeros, zeros, 1100))}`);

  // An IPv6 address the IPv4 socket cannot send to, as the first message, as
  // the first of the second chunk, and in the middle of it: the errno, then
  // the count of the messages before it.
  const mixed: u8[] = new Array<u8>(36);
  mixed.set(toD, 0);
  mixed.set(v6, RECORD);
  const at: i32[] = new Array<i32>(70);
  at[0] = RECORD;
  console.log(`fails first ${show(udpSendBatch(a, data, zeros, ones, mixed, at, zeros, zeros, 70))}`);
  at[0] = 0;
  at[64] = RECORD;
  console.log(`fails at 64 ${show(udpSendBatch(a, data, zeros, ones, mixed, at, zeros, zeros, 70))}`);
  at[64] = 0;
  at[66] = RECORD;
  console.log(`fails at 66 ${show(udpSendBatch(a, data, zeros, ones, mixed, at, zeros, zeros, 70))}`);
  console.log(netClose(a) + netClose(b) + netClose(c) + netClose(d));
  return 0;
};
