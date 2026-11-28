// `QuicListener.handleWindow` reads a datagram from a window `(buf, at, len)`
// the program chose, so a window that does not lie inside its buffer is
// dropped unread rather than read past, and it is tested the way
// `p256WindowFits` tests one: the length is checked to be non-negative
// before `at` is held to `length - len`. The window here, [3, 3 + -1),
// passes that second test alone (3 <= 4); the listener answers drop and the
// program exits 0.
import { QUIC_LISTENER_ANSWER_SIZE, QuicListener, QuicListenerAnswer } from "nish/net/quic-listener";
import { lcClientAddress, lcConfig, lcKindName, lcListenerEntropy } from "../net_quic_lifecycle/common";

export const main = (): i32 => {
  const listener = new QuicListener(lcConfig(false), lcListenerEntropy());
  const answer = new QuicListenerAnswer(QUIC_LISTENER_ANSWER_SIZE);
  const bytes: u8[] = [0x40, 1, 2];
  const at: i32 = 3;
  const none: i32 = 0;
  const minus: i32 = -1;
  const now: i64 = 1000;
  console.log(`an empty window at the end: ${lcKindName(listener.handleWindow(bytes, at, none, lcClientAddress(), now, answer))}`);
  console.log(`a negative length: ${lcKindName(listener.handleWindow(bytes, at, minus, lcClientAddress(), now, answer))}`);
  return 0;
};
