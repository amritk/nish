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

const TICK_US: i64 = 15625; // 64 ticks a second
const PEERS: i32 = 64;
const ADDRESS: i32 = 18;
const REPLY: i32 = 5;
const BURST: i32 = 1024; // the most datagrams read before the clock is looked at

class Peers {
  // One address and one reply a peer: its input, then the tick's number.
  readonly addrs: u8[] = [];
  readonly replies: u8[] = [];
  // Where each peer's address and reply start, for `udpSendBatch`.
  readonly addrOffs: i32[] = [];
  readonly offs: i32[] = [];
  readonly lens: i32[] = [];
  readonly zeros: i32[] = [];
}

const samePeer = (addrs: readonly u8[], at: i32, from: readonly u8[]): boolean => {
  let i = at;
  for (const byte of from) {
    if (i < 0 || i >= addrs.length || addrs[i] !== byte) {
      return false;
    }
    i++;
  }
  return true;
};

// Keeps one input. The newest wins, and a peer past the table is not answered.
const keep = (peers: Peers, from: readonly u8[], input: u8): void => {
  const { addrs, replies, addrOffs, offs } = peers;
  for (let slot = 0; slot < addrOffs.length && slot < offs.length; slot++) {
    if (samePeer(addrs, addrOffs[slot], from)) {
      const at = offs[slot];
      if (at >= 0 && at < replies.length) {
        replies[at] = input;
      }
      return;
    }
  }
  if (offs.length >= PEERS) {
    return;
  }
  addrOffs.push(addrs.length);
  for (const byte of from) {
    addrs.push(byte);
  }
  offs.push(replies.length);
  replies.push(input);
  for (let b = 1; b < REPLY; b++) {
    replies.push(0);
  }
  peers.lens.push(REPLY);
  peers.zeros.push(0);
};

// Takes what is waiting on the socket, up to BURST datagrams.
const receive = (fd: i32, peers: Peers, buf: u8[], from: u8[], meta: i32[]): void => {
  for (let n = 0; n < BURST; n++) {
    const size = udpRecvFrom(fd, buf, 0, buf.length, from, meta);
    if (size < 0) {
      return;
    }
    if (size > 0 && buf.length > 0) {
      keep(peers, from, buf[0]);
    }
  }
};

// Answers every peer, with one call when the kernel takes them all.
const answer = (fd: i32, peers: Peers, tick: i32): void => {
  const { addrs, replies, addrOffs, offs } = peers;
  for (const at of offs) {
    if (at >= 0 && at < replies.length - 4) {
      replies[at + 1] = toU8(tick & 255);
      replies[at + 2] = toU8((tick >> 8) & 255);
      replies[at + 3] = toU8((tick >> 16) & 255);
      replies[at + 4] = toU8((tick >> 24) & 255);
    }
  }
  const sent = udpSendBatch(
    fd, replies, offs, peers.lens, addrs, addrOffs, peers.zeros, peers.zeros, offs.length,
  );
  // The batch stops at the first peer the kernel refuses. That one and those
  // after it go one at a time, so one bad address costs the others nothing.
  let slot = sent.isOk() ? sent.value : 0;
  while (slot >= 0 && slot < offs.length && slot < addrOffs.length) {
    const one = udpSendBatch(
      fd, replies, [offs[slot]], [REPLY], addrs, [addrOffs[slot]], [0], [0], 1,
    );
    if (one.isErr() && tick % 64 === 0) {
      console.log(`peer ${slot} is not being answered`);
    }
    slot++;
  }
};

// Microseconds until `due`, or 0 once it has passed.
const until = (due: i64): i64 => {
  const now = monotonicNanos() / 1000;
  return now >= 0 && now < due ? due - now : 0;
};

export const main = (): i32 => {
  const fd = udpBind("127.0.0.1", 9000, 0);
  const loop = pollCreate();
  if (fd < 0 || loop < 0 || pollAdd(loop, fd, 1, 0) < 0) {
    console.log("could not bind port 9000");
    return 1;
  }
  const peers = new Peers();
  const ready = new Array<i32>(2);
  const buf = new Array<u8>(1500);
  const from = new Array<u8>(ADDRESS);
  const meta = new Array<i32>(2);
  const start = monotonicNanos() / 1000;
  for (let tick = 1; tick < 1000000; tick++) {
    const due = start + toI64(tick) * TICK_US;
    let left = until(due);
    while (left > 0) {
      if (pollWait(loop, ready, toI32(left / 1000)) > 0) {
        receive(fd, peers, buf, from, meta);
      }
      left = until(due);
    }
    // Once more, so a late tick, which never waited, still reads its inputs.
    receive(fd, peers, buf, from, meta);
    answer(fd, peers, tick);
  }
  return 0;
};
```

## Keep the clock, not the gap

`due` is worked out from the start and the tick's number, so it moves on by
exactly one tick each time, whatever the last tick cost. Setting it from the time
the work ended would add every tick's cost to the clock: with 1 ms of work a
tick, 64 ticks a second would become 60.

Use `monotonicNanos` and not the time of day, which can jump. When one machine
runs several of these processes and their ticks should fall together, start each
on a multiple of the tick, which every process on the machine agrees on:

```ts
const start = (monotonicNanos() / 1000 / TICK_US + 1) * TICK_US;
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

- **Read the socket each time it is ready, and before every answer.** Inputs left
  in the kernel's buffer are answered a tick late, and a full buffer drops the
  newest. A server that is behind does not wait at all, so without the read before
  `answer` it would send old inputs until it caught up.
- **Cap one read.** `receive` stops after `BURST` datagrams and lets the loop look
  at the clock. Without a cap, somebody who sends faster than the loop reads keeps
  it reading, and no tick is answered.
- **Keep the newest input a peer.** A list of every input lets one peer that
  sends too fast slow down the tick for all of them.
- **Send with [`udpSendBatch`](networking.md#many-datagrams-a-call-udpsendbatch-and-udprecvbatch).**
  One call hands the kernel every answer of the tick. It stops at the first
  answer the kernel refuses, and the count tells you how many went before it. If
  that is the first of the batch there is no count: the call gives an `Err`.
  Go on past that one, as `answer` does. Some addresses are refused every time (a
  source port of 0, a route that went away), so a server that stops there never
  answers the peers after it, on any tick. The answer that was refused can be
  dropped: the next tick's replaces it.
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
the kernel several at a time, with `udpSendBatch`. So queue every answer first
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

Leave `maxDatagramFrameSize` at `1500`, the most it takes. It is the largest
datagram frame a client may send you, and `0` turns datagrams off.

A client that opens more streams than the limit breaks the protocol, and its
connection is closed. The others do not notice.

## What is left to save

On a server written this way over HTTP/3, about half of the busy time is the
kernel's, and most of that is sending. The server's own half is spread over many
small steps, encryption among them, with no single one to fix. So what saves
the most is sending fewer packets: one datagram a client a tick, not one for
each thing that changed.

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
