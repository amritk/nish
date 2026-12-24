// A frame's window outside its buffer is the program's mistake, not the
// peer's, and `relayDecode` answers it with `FRAME_WINDOW` (-4) instead of
// reading: past the end, before the start, of negative length, and starting
// past or longer than the largest window a frame call takes. A window inside the buffer that holds too little is the
// peer's, `FRAME_TRUNCATED` (-1). Each guard in `relayDecode` that refuses a
// window is reached by one line here, and removing it changes that line.
import { RelayFrame, relayDecode } from "../../../examples/relay/frame";
import { n32 } from "../net_quic_frame/typed";

export const main = (): i32 => {
  const buf: u8[] = new Array<u8>(8);
  buf[4] = 0x04;
  console.log(`past the end: ${relayDecode(new RelayFrame(), buf, n32(4), n32(5))}`);
  console.log(`at the end: ${relayDecode(new RelayFrame(), buf, n32(8), n32(1))}`);
  console.log(`before the start: ${relayDecode(new RelayFrame(), buf, n32(-1), n32(2))}`);
  console.log(`too long: ${relayDecode(new RelayFrame(), buf, n32(0), n32(0x7fffffff))}`);
  console.log(`starting too far: ${relayDecode(new RelayFrame(), buf, n32(0x7fffffff), n32(1))}`);
  console.log(`a negative length: ${relayDecode(new RelayFrame(), buf, n32(4), n32(-1))}`);
  console.log(`an empty window: ${relayDecode(new RelayFrame(), buf, n32(8), n32(0))}`);
  console.log(`a PING cut short: ${relayDecode(new RelayFrame(), buf, n32(4), n32(4))}`);
  const long: u8[] = new Array<u8>(32);
  long[0] = 0x04;
  console.log(`a PING cut short of its buffer: ${relayDecode(new RelayFrame(), long, n32(0), n32(12))}`);
  return 0;
};
