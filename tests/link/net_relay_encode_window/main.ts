// An encoder's window outside its arrays is the program's mistake, and is
// answered as -1, as for a frame that does not fit, nothing written: a DATA
// payload past its buffer or before its start, and each frame at an offset
// before `out` or too near its end. Removing the guard a line reaches writes
// outside `out`. The last two lines are CLOSE reasons no frame carries: one
// that is not ASCII, and one longer than 65,535.
import {
  relayEncodeClose,
  relayEncodeData,
  relayEncodeHelloOk,
  relayEncodePong,
  relayEncodeStats,
} from "../../../examples/relay/frame";
import { n32 } from "../net_quic_frame/typed";

export const main = (): i32 => {
  const out: u8[] = new Array<u8>(64);
  const payload: u8[] = new Array<u8>(4);
  console.log(`DATA payload past its buffer: ${relayEncodeData(out, n32(0), n32(1), payload, n32(2), n32(3))}`);
  console.log(`DATA payload before its start: ${relayEncodeData(out, n32(0), n32(1), payload, n32(-1), n32(2))}`);
  console.log(`DATA at a negative offset: ${relayEncodeData(out, n32(-1), n32(1), payload, n32(0), n32(4))}`);
  console.log(`DATA past out: ${relayEncodeData(out, n32(60), n32(1), payload, n32(0), n32(4))}`);
  console.log(`HELLO_OK past out: ${relayEncodeHelloOk(out, n32(58), 1, n32(1200))}`);
  console.log(`HELLO_OK before out: ${relayEncodeHelloOk(out, n32(-1), 1, n32(1200))}`);
  console.log(`PONG past out: ${relayEncodePong(out, n32(48), 1, 2, 3)}`);
  console.log(`PONG before out: ${relayEncodePong(out, n32(-1), 1, 2, 3)}`);
  console.log(`STATS past out: ${relayEncodeStats(out, n32(52), 1, 2, 3)}`);
  console.log(`STATS before out: ${relayEncodeStats(out, n32(-1), 1, 2, 3)}`);
  console.log(`CLOSE past out: ${relayEncodeClose(out, n32(60), n32(1000), "bye")}`);
  console.log(`CLOSE past out writes nothing: ${out[60]}`);
  console.log(`CLOSE before out: ${relayEncodeClose(out, n32(-1), n32(1000), "bye")}`);
  console.log(`CLOSE that fits: ${relayEncodeClose(out, n32(57), n32(1000), "bye")}`);
  console.log(`CLOSE with a reason past ASCII: ${relayEncodeClose(out, n32(0), n32(1000), "caf\u00e9")}`);
  let long: string = "s";
  for (let k = 0; k < 16; k++) {
    long = long + long;
  }
  console.log(`CLOSE with 65536 of reason: ${relayEncodeClose(new Array<u8>(70000), n32(0), n32(1000), long)}`);
  return 0;
};
