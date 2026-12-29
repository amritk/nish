// `GrantVerifier.verify` answers a window outside its buffer as a malformed
// token, CLOSE_TOKEN_INVALID (1). The window here is a valid token's bytes
// and one past them: without the window test, the split clamps to the buffer
// and the token is accepted.
import { Secret, secret, wipe } from "nish:secret";
import { GRANT_OK, GrantVerifier, RelayGrant } from "../../../examples/relay/grant";
import { bytesOf } from "../crypto_x509/hex";
import { NOW, SECRET, TOKEN } from "../net_relay/grants";
import { n32 } from "../net_quic_frame/typed";

export const main = (): i32 => {
  console.log("a token read from a window past its buffer");
  const buf: u8[] = bytesOf(TOKEN);
  const v = new GrantVerifier();
  const key: Secret<u8[]> = secret(bytesOf(SECRET));
  const out = new RelayGrant();
  const whole: i32 = v.verify(buf, n32(0), toI32(buf.length), NOW, key, out);
  console.log(`the whole token: ${whole === GRANT_OK ? "ok" : out.reason}`);
  const code: i32 = v.verify(buf, n32(0), toI32(buf.length) + 1, NOW, key, out);
  console.log(`one byte past it: ${code} ${out.reason}`);
  const before: i32 = v.verify(buf, n32(-1), n32(2), NOW, key, out);
  console.log(`one byte before it: ${before} ${out.reason}`);
  wipe(key);
  return 0;
};
