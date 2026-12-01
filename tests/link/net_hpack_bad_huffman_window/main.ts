// The Huffman primitives take a window too, and answer one outside the buffer
// the same way, here with a negative offset: hpackHuffmanDecode answers
// HPACK_ERR_WINDOW (-10) and appends nothing.
import { HpackHuffman, hpackHuffmanDecode } from "nish/net/hpack";

export const main = (): i32 => {
  // Read from an array, so the call has no constant argument the compiler
  // refuses (docs/LANGUAGE.md, "Contracts a call must meet").
  const hidden: i32[] = [-1];
  const h = new HpackHuffman();
  const src: u8[] = [31];
  const out: u8[] = [];
  console.log(`a window of 1 byte: ${hpackHuffmanDecode(h, src, 0, 1, out)}`);
  const before: i32 = toI32(out.length);
  console.log(`a window before the start: ${hpackHuffmanDecode(h, src, hidden[0], 1, out)}`);
  console.log(`bytes appended: ${toI32(out.length) - before}`);
  return 0;
};
