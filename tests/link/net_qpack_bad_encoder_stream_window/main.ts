// The encoder stream's bytes are a window the program chose, so a window that
// does not lie inside its buffer is the program's mistake: the decoder answers
// QPACK_BAD_WINDOW (-2), reads nothing, and the answer does not stick.
import { QpackDecoder } from "nish/net/qpack";

export const main = (): i32 => {
  const limit: i32 = 4096;
  const dec = new QpackDecoder(limit);
  const stream: u8[] = [32, 32];
  const one: i32 = 1;
  const two: i32 = 2;
  console.log(`Set Dynamic Table Capacity 0, inside the window: ${dec.receiveEncoderStream(stream, one, one)}`);
  console.log(`a window past the end: ${dec.receiveEncoderStream(stream, one, two)}`);
  console.log(`inside the window again: ${dec.receiveEncoderStream(stream, one, one)}`);
  return 0;
};
