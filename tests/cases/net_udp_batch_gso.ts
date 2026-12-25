// udpSendBatch with a segment size and an ECN mark per message, which `tests/run.js` runs on
// each platform. Six messages go out in one batch: three with no segment and
// three with segments of 400, 600 and 1,200, alternately to b and c. On Linux
// the kernel splits each segmented message, so b reads five datagrams and c
// five, each checked against its bytes and its sender and shown with the mark
// it arrived with; on Darwin the batch answers Err(95) before anything is
// sent, and both receivers stay empty. Then two marked messages go in one batch
// over IPv6, whose mark is a control message of its own (`IPV6_TCLASS`). A host
// without `::1` prints `six none`.
const RECORD: i32 = 18;

/** `Ok(n)` as `ok n` and `Err(e)` as `err e`. */
const show = (r: Result<i32, i32>): string => {
  if (r.isOk()) {
    return `ok ${r.value}`;
  }
  return `err ${r.error}`;
};

/** The port in an 18-byte address record. */
const portOf = (from: readonly u8[]): i32 => {
  if (from.length < RECORD) {
    return -1;
  }
  return (toI32(from[16]) << 8) | toI32(from[17]);
};

/**
 * Reads the datagrams `fd` should hold, whose starts in `data` are `starts`
 * and whose lengths are `lens`, then one more: each as its length, with `!`
 * when its bytes or its sender are wrong, a `/` and the ECN bits it carried,
 * and the last receive's answer.
 */
const readAll = (fd: i32, sender: i32, data: readonly u8[], starts: readonly i32[], lens: readonly i32[]): string => {
  const buf: u8[] = new Array<u8>(2048);
  const from: u8[] = new Array<u8>(RECORD);
  const meta: i32[] = [0, 0];
  const line: string[] = [];
  for (let k = 0; k < starts.length && k < lens.length; k++) {
    const start = starts[k];
    const want = lens[k];
    let n = udpRecvFrom(fd, buf, 0, buf.length, from, meta);
    while (n === -11) {
      n = udpRecvFrom(fd, buf, 0, buf.length, from, meta);
    }
    let intact = n === want && portOf(from) === sender;
    for (let j = 0; intact && j < n && j < buf.length; j++) {
      const at = start + j;
      intact = at >= 0 && at < data.length && buf[j] === data[at];
    }
    line.push(`${n}${intact ? "" : "!"}/${meta[1]}`);
  }
  line.push(`${udpRecvFrom(fd, buf, 0, buf.length, from, meta)}`);
  return line.join(" ");
};

/** The answer of a batch of two marked messages over `::1`, and what arrived. */
const six = (data: readonly u8[]): string => {
  const s = udpBind("::1", 0, 0);
  const r = udpBind("::1", 0, 0);
  if (s < 0 || r < 0) {
    return "none";
  }
  const to: u8[] = new Array<u8>(RECORD);
  netAddress(to, "::1", netLocalPort(r));
  const zeros: i32[] = [0, 0];
  const sent = udpSendBatch(s, data, [0, 5], [5, 9], to, zeros, zeros, [1, 2], 2);
  const none: i32[] = [];
  const got = sent.isOk()
    ? readAll(r, netLocalPort(s), data, [0, 5], [5, 9])
    : readAll(r, netLocalPort(s), data, none, none);
  return `${show(sent)}: ${got}, ${netClose(s) + netClose(r)}`;
};

export const main = (): number => {
  const a = udpBind("127.0.0.1", 0, 0);
  const b = udpBind("127.0.0.1", 0, 0);
  const c = udpBind("127.0.0.1", 0, 0);
  const addrs: u8[] = new Array<u8>(2 * RECORD);
  const one: u8[] = new Array<u8>(RECORD);
  netAddress(one, "127.0.0.1", netLocalPort(b));
  addrs.set(one, 0);
  netAddress(one, "127.0.0.1", netLocalPort(c));
  addrs.set(one, RECORD);

  const data: u8[] = new Array<u8>(4615);
  for (let i = 0; i < data.length; i++) {
    data[i] = toU8(i % 251);
  }
  // b: 3 bytes; 1,000 in segments of 400; 7 bytes.
  // c: 2,400 in segments of 1,200; 5 bytes; 1,200 in segments of 600.
  const offs: i32[] = [0, 3, 2403, 3403, 3408, 3415];
  const lens: i32[] = [3, 2400, 1000, 5, 7, 1200];
  const to: i32[] = [0, RECORD, 0, RECORD, 0, RECORD];
  const segs: i32[] = [0, 1200, 400, 0, 0, 600];
  const ecns: i32[] = [1, 2, 3, 0, 2, 1];
  const sent = udpSendBatch(a, data, offs, lens, addrs, to, segs, ecns, 6);
  console.log(`send ${show(sent)}`);
  if (sent.isOk()) {
    console.log(`b ${readAll(b, netLocalPort(a), data, [0, 2403, 2803, 3203, 3408], [3, 400, 400, 200, 7])}`);
    console.log(`c ${readAll(c, netLocalPort(a), data, [3, 1203, 3403, 3415, 4015], [1200, 1200, 5, 600, 600])}`);
  } else {
    const none: i32[] = [];
    console.log(`b ${readAll(b, netLocalPort(a), data, none, none)}`);
    console.log(`c ${readAll(c, netLocalPort(a), data, none, none)}`);
  }
  console.log(netClose(a) + netClose(b) + netClose(c));
  console.log(`six ${six(data)}`);
  return 0;
};
