// `GrantVerifier.verify` refuses a window outside its buffer as a malformed
// token, with the close code and reason any other malformed token gets.
import { Secret, secret, wipe } from "nish:secret";
import { GrantVerifier, RelayGrant } from "../../../examples/relay/grant";
import { n32, n64 } from "../net_quic_frame/typed";

export const main = (): i32 => {
  console.log("a token read from a window past its buffer");
  const buf: u8[] = new Array<u8>(4);
  const v = new GrantVerifier();
  const key: Secret<u8[]> = secret([toU8(1)]);
  const out = new RelayGrant();
  console.log(`${v.verify(buf, n32(0), n32(5), n64(0), key, out)} ${out.reason}`);
  console.log(`${v.verify(buf, n32(-1), n32(2), n64(0), key, out)} ${out.reason}`);
  wipe(key);
  return 0;
};
