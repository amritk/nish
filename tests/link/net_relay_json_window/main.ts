// `RelayJson.read` refuses a window outside its buffer like any other
// document it cannot read: it answers `false`, and the reader holds no member.
import { RelayJson } from "../../../examples/relay/json";
import { n32 } from "../net_quic_frame/typed";

export const main = (): i32 => {
  console.log("a document read from a window past its buffer");
  const buf: u8[] = new Array<u8>(2);
  const j = new RelayJson();
  console.log(`${j.read(buf, n32(-1), n32(2))} ${j.count}`);
  console.log(`${j.read(buf, n32(1), n32(2))} ${j.count}`);
  return 0;
};
