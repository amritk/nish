// `RelayJson.read` refuses a window outside its buffer as it refuses every
// document it cannot read, and holds no member after, not even the one of the
// document read before it. `websocketIsUtf8` refuses
// the first two windows on its own; without the window test, the last one's
// end, `off + len`, overflows and panics.
import { RelayJson } from "../../../examples/relay/json";
import { n32 } from "../net_quic_frame/typed";

/** Reads `{"a":1}` into `j`, then the refused window of `buf`: the members held after each, and the refusal. */
const refused = (j: RelayJson, buf: u8[], off: i32, len: i32): string => {
  const good: u8[] = [toU8(123), toU8(34), toU8(97), toU8(34), toU8(58), toU8(49), toU8(125)];
  j.read(good, n32(0), n32(7));
  const before: i32 = j.count;
  const read: boolean = j.read(buf, off, len);
  return `held ${before}, then ${read} ${j.count}`;
};

export const main = (): i32 => {
  console.log("a document read from a window past its buffer");
  const buf: u8[] = new Array<u8>(2);
  const j = new RelayJson();
  console.log(`before the start: ${refused(j, buf, n32(-1), n32(2))}`);
  console.log(`past the end: ${refused(j, buf, n32(1), n32(2))}`);
  console.log(`an end past i32: ${refused(j, buf, n32(2147483647), n32(1))}`);
  return 0;
};
