// An encoder's window outside its buffer is the program's mistake, and the
// encoder answers -1, as for a frame that does not fit, instead of writing.
// Without the window tests, a DATA payload from [2, 2 + 3) of 4 bytes copies
// what it can and answers 6, and a PONG at -1 writes `out[-1]` and panics.
import { relayEncodeData, relayEncodePong } from "../../../examples/relay/frame";
import { n32, n64 } from "../net_quic_frame/typed";

export const main = (): i32 => {
  console.log("a DATA payload from a window past its buffer");
  const out: u8[] = new Array<u8>(64);
  const payload: u8[] = new Array<u8>(4);
  console.log(`payload past the end: ${relayEncodeData(out, n32(0), n32(1), payload, n32(2), n32(3))}`);
  console.log(`frame before the start: ${relayEncodePong(out, n32(-1), n64(1), n64(2), n64(3))}`);
  return 0;
};
