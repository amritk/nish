// The header-list limit is the caller's number. A constructor cannot answer, so a
// negative one makes a refused decoder: every `decode` answers
// HPACK_ERR_ARGUMENT (-11), where a limit of 0 answers HPACK_LIST_TOO_LARGE (1).
import { HpackDecoder } from "nish/net/hpack";

export const main = (): i32 => {
  // Read from an array, so the compiler does not know the value when it builds the call.
  const hidden: i32[] = [-1];
  // `:method: GET`, entry 2 of the static table.
  const block: u8[] = [130];
  const none = new HpackDecoder(4096, 0);
  console.log(`a header-list limit of ${none.maxHeaderListSize}: ${none.decode(block, 0, 1)}`);
  const refused = new HpackDecoder(4096, hidden[0]);
  console.log(`a header-list limit of -1: ${refused.decode(block, 0, 1)}`);
  console.log(`and again: ${refused.decode(block, 0, 1)}`);
  return 0;
};
