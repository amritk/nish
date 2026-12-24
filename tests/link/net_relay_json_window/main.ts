// `RelayJson.read` refuses a window outside its buffer as it refuses every
// document it cannot read, and holds no member after. `websocketIsUtf8` refuses
// the first two windows on its own; without the window test, the last one's
// end, `off + len`, overflows and panics.
import { RelayJson } from "../../../examples/relay/json";
import { n32 } from "../net_quic_frame/typed";

export const main = (): i32 => {
  console.log("a document read from a window past its buffer");
  const buf: u8[] = new Array<u8>(2);
  const j = new RelayJson();
  console.log(`before the start: ${j.read(buf, n32(-1), n32(2))} ${j.count}`);
  console.log(`past the end: ${j.read(buf, n32(1), n32(2))} ${j.count}`);
  console.log(`an end past i32: ${j.read(buf, n32(2147483647), n32(1))} ${j.count}`);
  return 0;
};
