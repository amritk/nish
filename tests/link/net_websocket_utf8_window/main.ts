// `websocketIsUtf8` with a window outside its buffer answers false rather
// than answering for bytes it was not given.
import { websocketIsUtf8 } from "nish/net/websocket";

export const main = (): i32 => {
  const text: u8[] = [104, 105];
  const off: i32 = 3;
  const len: i32 = 0;
  console.log("checking a window that starts past the end");
  const ok: boolean = websocketIsUtf8(text, off, len);
  console.log(`answered: ${ok ? "valid" : "invalid"}`);
  console.log(`the whole array: ${websocketIsUtf8(text, 0, 2) ? "valid" : "invalid"}`);
  return 0;
};
