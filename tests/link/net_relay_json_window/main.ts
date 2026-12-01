// `RelayJson.read` refuses a window outside its buffer as it refuses every
// document it cannot read. Without the window test, [-1, -1 + 2) checks
// `buf[-1]` for UTF-8 and panics.
import { RelayJson } from "../../../examples/relay/json";
import { n32 } from "../net_quic_frame/typed";

export const main = (): i32 => {
  console.log("a document read from a window past its buffer");
  const buf: u8[] = new Array<u8>(2);
  console.log(`before the start: ${new RelayJson().read(buf, n32(-1), n32(2))}`);
  console.log(`past the end: ${new RelayJson().read(buf, n32(1), n32(2))}`);
  return 0;
};
