// Four threads decode the same patterned class at once, each with a decoder of
// its own, and every answer is the one a single thread gets: a compiled
// pattern, whose buffers a match writes, is held by one decoder and never by
// the module (docs/wp61-json-typed-checks.md, 4.4). The threads are C's,
// because `spawn` and `parallelFrom` refuse a decode into a class with a
// `string` field.
import { decodeRound } from "./rows";

declare function decode_on_threads(rounds: i32): i32;

export const main = (): i32 => {
  console.log(`one thread: ${decodeRound(200)} of 400`);
  console.log(`four threads: ${decode_on_threads(200)} of 1600`);
  return 0;
};
