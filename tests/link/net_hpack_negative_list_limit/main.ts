// The header-list limit is the caller's number, so a negative one panics. A
// constant `-1` breaks that contract at compile time, so the constructor
// call is refused with NL2828 (docs/LANGUAGE.md, "Contracts a call must
// meet").
import { HpackDecoder } from "nish/net/hpack";

export const main = (): i32 => {
  const none = new HpackDecoder(4096, 0);
  console.log(`a header-list limit of ${none.maxHeaderListSize}`);
  const refused = new HpackDecoder(4096, -1);
  console.log(`unreachable: a limit of ${refused.maxHeaderListSize}`);
  return 0;
};
