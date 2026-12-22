// `FormWriter` and text that is no valid UTF-8, which a string holds as UTF-8
// bytes in a program and as UTF-16 on Node. A program writes the bytes it was
// given; Node writes half a surrogate pair as U+FFFD, as `URLSearchParams` does.
// So the two print different lines here, and `tests/run.js` checks each.
import { FormWriter } from "nish/net/url";

export const main = (): i32 => {
  const f: FormWriter = new FormWriter();
  f.add("half", "a\ud800b");
  f.add("other half", "\udc00");
  f.add("half then text", "\ud800\ue000");
  f.add("whole", "\ud83d\ude00");
  const body: u8[] = f.finish();
  console.log(String.fromBytes(body, 0, toI32(body.length)));
  return 0;
};
