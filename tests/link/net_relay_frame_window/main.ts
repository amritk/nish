// A frame's window outside its buffer is the program's mistake, not the
// peer's, and `relayDecode` answers it with `FRAME_WINDOW` (-4) instead of
// reading. Without the window test, [4, 4 + 5) of 8 bytes reads type 0 and
// answers `FRAME_UNKNOWN_TYPE`, and [-1, -1 + 2) reads `buf[-1]` and panics.
import { RelayFrame, relayDecode } from "../../../examples/relay/frame";
import { n32 } from "../net_quic_frame/typed";

export const main = (): i32 => {
  console.log("a frame decoded from a window past its buffer");
  const buf: u8[] = new Array<u8>(8);
  console.log(`past the end: ${relayDecode(new RelayFrame(), buf, n32(4), n32(5))}`);
  console.log(`before the start: ${relayDecode(new RelayFrame(), buf, n32(-1), n32(2))}`);
  return 0;
};
