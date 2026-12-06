// `openTerminal` refuses a framebuffer of more than 2^31 - 1 pixels with an
// `Err`, before it looks for a terminal, so the answer is the same with or
// without one: a `Terminal` would otherwise be made with no framebuffer at
// all. A side of 0 asks for none, so 0 × 65536 is not refused for its size,
// and a pipe's stdin is what refuses it here.
import { defaultTerminalOptions, openTerminal } from "nish/term-io";

const tried = (w: i32, h: i32): string => {
  const options = defaultTerminalOptions();
  options.framebufferWidth = w;
  options.framebufferHeight = h;
  const opened = openTerminal(options);
  if (opened.isErr()) {
    return opened.error;
  }
  opened.value.close();
  return "opened";
};

export const main = (): i32 => {
  console.log(tried(65536, 65536));
  console.log(tried(46341, 46341));
  console.log(tried(0, 65536) === tried(-1, 0) ? "no framebuffer: refused as a pipe" : "differ");
  return 0;
};
