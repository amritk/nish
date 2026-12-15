// WP79 S4: the Winsock port's own guards (docs/security/runtime.md, "The
// Windows network runtime (WP79 S4)", RT-W1 to RT-W9). The windows section of
// tests/run.js links it as `nish_net.exe` and runs it under Wine; CI's
// windows job runs the same file natively. Check 7's pair is AF_UNIX where
// that form succeeds and the loopback TCP fallback otherwise: Wine 9 has no
// AF_UNIX, and on windows-latest the AF_UNIX pair answered -5. The answer is the exit status: 0,
// or the number of the first check that failed, with a line on stderr naming
// it, so each RT-W row cites the number that fails without its guard. RT-W9
// is the exception: its checks reach a kernel that tells its guards apart only
// natively, so the record lists those guards as untested.

import {
  netAddress,
  netClose,
  netLocalPort,
  netRead,
  netWrite,
  pollAdd,
  pollCreate,
  pollRemove,
  tcpListen,
  udpBind,
  udpSendTo,
  unixSocketPair,
} from "nish:net"

const fail = (n: number, what: string): number => {
  writeError(`nish_net: check ${n} failed: ${what}\n`);
  return n;
};

export const main = (): number => {
  // 1 (RT-W1): a loop id is no handle, so `netClose` frees the loop rather
  // than handing it to `closesocket`, and a second close finds none.
  const loop = pollCreate();
  if (loop < 0) {
    return fail(1, `pollCreate answered ${loop}`);
  }
  const other = pollCreate();
  const closed = netClose(other);
  const again = netClose(other);
  if (closed !== 0 || again !== -9) {
    return fail(1, `closing a loop answered ${closed}, then ${again}; want 0, then -9`);
  }

  // 2 (RT-W1): a loop id where a socket belongs is refused as no socket, -9.
  const buf: u8[] = new Array<u8>(8);
  const asSocket = pollAdd(loop, loop, 1, 1);
  const readLoop = netRead(loop, buf, 0, 8);
  if (asSocket !== -9 || readLoop !== -9) {
    return fail(2, `a loop id as a socket answered ${asSocket} to pollAdd and ${readLoop} to netRead; want -9`);
  }

  // 3 (RT-W2): a second listener on a held port is refused, -98, so no
  // socket in this process can take another's connections.
  const first = tcpListen("127.0.0.1", 0, 4);
  const port = netLocalPort(first);
  const second = tcpListen("127.0.0.1", port, 4);
  if (first < 0 || port <= 0 || second !== -98) {
    return fail(3, `a second listener on port ${port} answered ${second}; want -98`);
  }

  // 4 (RT-W5): a closed socket leaves every loop that watched it, so a
  // remove of it finds nothing, -2, and a handle Windows reuses starts clean.
  const watched = udpBind("127.0.0.1", 0, 0);
  const added = pollAdd(loop, watched, 1, 5);
  netClose(watched);
  const removed = pollRemove(loop, watched);
  if (added !== 0 || removed !== -2) {
    return fail(4, `a closed socket's remove answered ${removed} (its add ${added}); want -2`);
  }

  // 5: an IPv6 destination from an IPv4 socket is -97, as on Linux.
  const v4 = udpBind("127.0.0.1", 0, 0);
  const to6: u8[] = new Array<u8>(18);
  netAddress(to6, "::1", 9);
  const data: u8[] = [toU8(1), toU8(2), toU8(3)];
  const sent = udpSendTo(v4, data, 0, 3, to6, 0, 0);
  if (sent !== -97) {
    return fail(5, `an IPv6 destination from an IPv4 socket answered ${sent}; want -97`);
  }

  // 6 (RT-W8): a sequenced-packet pair has no Windows form, -95, and a
  // stream pair carries bytes from one end to the other.
  const fds: i32[] = [0, 0];
  const seq = unixSocketPair(2, fds);
  if (seq !== -95) {
    return fail(6, `a NET_UNIX_SEQPACKET pair answered ${seq}; want -95`);
  }
  const pair = unixSocketPair(1, fds);
  if (pair !== 0) {
    return fail(7, `a stream pair answered ${pair}`);
  }
  const wrote = netWrite(fds[0], data, 0, 3);
  const got = netRead(fds[1], buf, 0, 8);
  if (wrote !== 3 || got !== 3 || buf[2] !== toU8(3)) {
    return fail(7, `the pair carried ${got} of ${wrote} bytes`);
  }

  // 8 (RT-W9): a number with both low bits set is a loop id's form, and the
  // kernel ignores those bits, so `fds[0] | 3` names the same socket as
  // `fds[0]`: the write is refused, -9, before Winsock sees the number. Only
  // a native kernel fails this check without the guard: Wine keeps a handle's
  // low bits and refuses `fds[0] | 3` itself.
  const aliased = netWrite(fds[0] | 3, data, 0, 3);
  if (aliased !== -9) {
    return fail(8, `a write to socket ${fds[0]} | 3 answered ${aliased}; want -9`);
  }

  netClose(fds[0]);
  netClose(fds[1]);
  netClose(v4);
  netClose(first);
  netClose(loop);
  console.log("ok");
  return 0;
};
