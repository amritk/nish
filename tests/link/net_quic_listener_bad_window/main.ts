// `QuicListener.handleWindow` reads a datagram from a window `(buf, at, len)`
// the program chose, so a window that does not lie inside its buffer is
// dropped unread rather than read past, and it is tested the way
// `p256WindowFits` tests one: the length is checked to be non-negative
// before `at` is held to `length - len`. The window here, [3, 3 + -1),
// passes that second test alone (3 <= 4). The last window is one byte longer
// than a 1200-byte datagram whose long header names an unknown version: the
// parser clamps a window's end to its array, so without the test the
// listener would read the datagram and answer version negotiation. The
// listener answers drop to each and the program exits 0.
import { QUIC_LISTENER_ANSWER_SIZE, QuicListener, QuicListenerAnswer } from "nish/net/quic-listener";
import { lcClientAddress, lcConfig, lcKindName, lcListenerEntropy } from "../net_quic_lifecycle/common";

export const main = (): i32 => {
  const listener = new QuicListener(lcConfig(false), lcListenerEntropy());
  const answer = new QuicListenerAnswer(QUIC_LISTENER_ANSWER_SIZE);
  const bytes: u8[] = [0x40, 1, 2];
  const at: i32 = 3;
  const none: i32 = 0;
  const minus: i32 = -1;
  const unknown: u8[] = new Array<u8>(1200);
  unknown[0] = 0xc0;
  unknown[1] = 0x0a;
  unknown[2] = 0x0a;
  unknown[3] = 0x0a;
  unknown[4] = 0x0a;
  unknown[5] = 8;
  unknown[14] = 8;
  const start: i32 = 0;
  const over: i32 = 1201;
  const now: i64 = 1000;
  console.log(`an empty window at the end: ${lcKindName(listener.handleWindow(bytes, at, none, lcClientAddress(), now, answer))}`);
  console.log(`a negative length: ${lcKindName(listener.handleWindow(bytes, at, minus, lcClientAddress(), now, answer))}`);
  console.log(`a window one byte past the array: ${lcKindName(listener.handleWindow(unknown, start, over, lcClientAddress(), now, answer))}`);
  const fits: i32 = 1200;
  console.log(`the same datagram in its window: ${lcKindName(listener.handleWindow(unknown, start, fits, lcClientAddress(), now, answer))}`);
  return 0;
};
