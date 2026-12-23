# A fixed-tick datagram server

A game server, or anything else that keeps many clients in step, does the same
work on a clock: read every client's newest input, move the world on by one
step, and send every client the result. This page builds that loop on
`nish:net`: the clock, the wait, and one batch of answers a tick. It then shows
the same loop over HTTP/3, where a browser is the client. The calls it uses are
described in [Networking](networking.md); the rules are in the reference,
[`nish:net`](../../reference/language/builtins.md#nishnet-addresses-non-blocking-tcp-and-udp-and-the-readiness-loop).

## The whole loop

This server answers up to 64 peers 64 times a second. A peer joins by sending a
datagram, and its first byte is its input. Every tick, each peer gets the tick's
number and its own last input back.

<!-- nish:ok -->
```ts
import { pollAdd, pollCreate, pollWait, udpBind, udpRecvFrom, udpSendBatch } from "nish:net";
import { monotonicNanos } from "nish:process";

const TICK_NS: i64 = 15625000; // 64 ticks a second
const PEERS: i32 = 64;
const ADDRESS: i32 = 18;
const REPLY: i32 = 5;

class Peers {
  // One address and one reply a peer: the tick's number, then the input.
  readonly addrs: u8[] = new Array<u8>(PEERS * ADDRESS);
  readonly replies: u8[] = new Array<u8>(PEERS * REPLY);
  // Where each peer's reply and address start, for `udpSendBatch`.
  readonly offs: i32[] = [];
  readonly lens: i32[] = [];
  readonly addrOffs: i32[] = [];
  readonly zeros: i32[] = [];
}

const samePeer = (peers: Peers, at: i32, from: readonly u8[]): boolean => {
  for (let i = 0; i < ADDRESS; i++) {
    if ((peers.addrs[at + i] ?? 0) !== (from[i] ?? 0)) {
      return false;
    }
  }
  return true;
};

// Keeps one input. The newest wins, and a peer past the table is not answered.
const keep = (peers: Peers, from: readonly u8[], input: u8): void => {
  let slot = 0;
  while (slot < peers.offs.length && !samePeer(peers, slot * ADDRESS, from)) {
    slot++;
  }
  if (slot >= PEERS) {
    return;
  }
  if (slot === peers.offs.length) {
    peers.addrs.set(from, slot * ADDRESS);
    peers.offs.push(slot * REPLY);
    peers.lens.push(REPLY);
    peers.addrOffs.push(slot * ADDRESS);
    peers.zeros.push(0);
  }
  peers.replies.fill(input, slot * REPLY + 4, slot * REPLY + REPLY);
};

// Takes everything waiting on the socket.
const receive = (fd: i32, peers: Peers, buf: u8[], from: u8[], meta: i32[]): void => {
  let size = udpRecvFrom(fd, buf, 0, buf.length, from, meta);
  while (size >= 0) {
    if (size > 0) {
      keep(peers, from, buf[0] ?? 0);
    }
    size = udpRecvFrom(fd, buf, 0, buf.length, from, meta);
  }
};

// Answers every peer with one call. A lost answer is replaced by the next tick's.
const answer = (fd: i32, peers: Peers, tick: i32): void => {
  for (let slot = 0; slot < peers.offs.length; slot++) {
    for (let b = 0; b < 4; b++) {
      const at = slot * REPLY + b;
      peers.replies.fill(toU8((tick >> (b * 8)) & 255), at, at + 1);
    }
  }
  const sent = udpSendBatch(
    fd, peers.replies, peers.offs, peers.lens, peers.addrs, peers.addrOffs,
    peers.zeros, peers.zeros, peers.offs.length,
  );
  if (sent.isErr()) {
    console.log(`tick ${tick}: nothing sent`);
  }
};

export const main = (): i32 => {
  const fd = udpBind("127.0.0.1", 9000, 0);
  const loop = pollCreate();
  if (fd < 0 || loop < 0 || pollAdd(loop, fd, 1, 0) < 0) {
    console.log("could not bind port 9000");
    return 1;
  }
  const peers = new Peers();
  const ready = new Array<i32>(1);
  const buf = new Array<u8>(1500);
  const from = new Array<u8>(ADDRESS);
  const meta = new Array<i32>(2);
  let due = monotonicNanos() + TICK_NS;
  for (let tick = 0; tick < 1000000; tick++) {
    let left = due - monotonicNanos();
    while (left > 0) {
      if (pollWait(loop, ready, toI32(left / 1000000)) > 0) {
        receive(fd, peers, buf, from, meta);
      }
      left = due - monotonicNanos();
    }
    answer(fd, peers, tick);
    due += TICK_NS;
  }
  return 0;
};
```

## Keep the clock, not the gap

`due` moves on by exactly one tick each time, whatever the last tick cost.
Setting it from the time the work ended (`due = monotonicNanos() + TICK_NS`)
would add every tick's cost to the clock, and 64 ticks a second would become 60.

Use `monotonicNanos` and not the time of day, which can jump. When one machine
runs several of these processes and their ticks should fall together, start each
on a multiple of the tick, which every process on the machine agrees on:

```ts
let due = (monotonicNanos() / TICK_NS + 2) * TICK_NS;
```

A server that falls behind runs its late ticks back to back until it has caught
up. If a tick can cost more than its share for long, decide what to drop: skip
to the next `due` still in the future, and count what you skipped.

## Wait in milliseconds, then stay awake

`pollWait` takes whole milliseconds. The loop rounds down: with 3.4 ms left it
sleeps for up to 3, and with less than 1 left it asks for `0`, which looks at the
socket and comes straight back. So the last millisecond before a tick is spent
awake, reading whatever arrives, and the tick starts on time.

That costs up to 1 ms of processor time a tick, about 6 % of a core at 64 ticks a
second. Rounding up instead gives the core back and starts ticks up to a
millisecond late.

Do not wait with `0` for the whole tick. It is no more exact, and it takes the
whole core.

## Read everything, send once

- **Empty the socket each time it is ready.** Inputs left in the kernel's buffer
  are answered a tick late, and a full buffer drops the newest.
- **Keep the newest input a peer.** A list of every input lets one peer that
  sends too fast slow down the tick for all of them.
- **Send with [`udpSendBatch`](networking.md#many-datagrams-a-call-udpsendbatch-and-udprecvbatch).**
  One call hands the kernel every answer of the tick. If the count it answers is
  below the number you asked for, the rest were not sent. A tick server can
  ignore that, because the next tick's answer replaces a lost one. A program that
  cannot must send them again.
- **Bound the table.** `keep` ignores a peer when all 64 places are taken. An
  address in a UDP datagram is whatever its sender wrote there, so a table that
  grows with each new address is one anybody can fill, and answers sent to it go
  to people who never asked. This example has no defence against that beyond its
  size: put it on a network you trust, or use HTTP/3 as below, which checks that
  a client can receive at its address before it sends much there.

## Browser clients: HTTP/3 datagrams

A browser cannot send plain UDP. It can open a WebTransport session, whose
datagrams are encrypted and otherwise behave the same: they may be lost, and a
lost one is not sent again. `Http3Server` in `nish/net/http3-server` owns the socket's
connections and `WebTransport` in `nish/net/webtransport` is one session's
events. The loop does not change, only what reads and what answers:

```ts
// A tick: one datagram a session, then one flush for all of them.
for (let slot = 0; slot < sessions; slot++) {
  wts[slot].sendDatagram(ids[slot], state, 0, state.length);
  server.touch(slot);
}
server.flush(monotonicNanos() / 1000000);
```

`sendDatagram` only queues. `touch` marks the connection as having something to
send, and `flush` seals the packets of every marked connection and hands them to
the kernel together, as `udpSendBatch` does above. So queue every answer first
and call `flush` once: a flush a client is a system call a client.

`sendDatagram` answers a negative number when the session cannot take the
datagram, for one because it is larger than the client accepts. Keep a state
update to about 1,000 bytes, so it fits one packet on any path.

### Size the connection for datagrams

A connection's buffers are set by the configuration you pass, and the ones that
hold streams are not used by a client that only sends datagrams. These are the
fields of `QuicServerConfig` to lower:

| Field | A datagram server |
| --- | --- |
| `maxStreamsBidi` | `2`: the session itself is one stream |
| `maxStreamsUni` | `4`: HTTP/3 needs three |
| `localStreams` | `3`: the server's own three |
| `maxStreamData` | `2048`, with a `maxFieldSectionSize` of `1000` in `Http3Config` |
| `maxData` | `16384` |
| `maxDatagramFrameSize` | `1500` |

A client that opens more streams than the limit breaks the protocol, and its
connection is closed. The others do not notice.

## One process a core, one group a process

One loop is one thread, so it uses one core. To use the others, run one process
a core, each with its own port, and give each process whole groups of clients
(a match, a room), so nothing is shared. Set each to its core with
`setCpuAffinity` from `nish:process`.

- **Give each group its own process when you can.** A process with several groups
  answers them one after the other, so the last group's tick starts late by what
  the others cost.
- **A crash ends every group in the process.** With several in one, a fault in one
  match is the end of all of them.

## Where next

- [Networking](networking.md): every call this page uses, and what each one
  answers when it fails.
- [The library reference](../../reference/index.md): `Http3Server`,
  `WebTransport` and their configuration, field by field.
- [Cross-compiling](cross-compiling.md): what the batch calls do on macOS and
  Windows.
