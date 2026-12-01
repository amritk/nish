// The decoder stream's bytes are a window the program chose, so a window that
// does not lie inside its buffer is the program's mistake: the encoder answers
// QPACK_BAD_WINDOW (-2), reads nothing, and the answer does not stick.
import { QpackEncoder } from "nish/net/qpack";

export const main = (): i32 => {
  const enc = new QpackEncoder();
  const stream: u8[] = [72];
  const zero: i32 = 0;
  const one: i32 = 1;
  const before: i32 = -1;
  console.log(`a Stream Cancellation, inside the window: ${enc.receiveDecoderStream(stream, zero, one)}`);
  console.log(`a window before the start: ${enc.receiveDecoderStream(stream, before, one)}`);
  console.log(`inside the window again: ${enc.receiveDecoderStream(stream, zero, one)}`);
  return 0;
};
