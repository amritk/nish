// The Huffman primitives and the cursor take a window too, and answer one
// outside the buffer without reading it: hpackHuffmanDecode and
// hpackHuffmanEncode answer HPACK_ERR_WINDOW (-10) and append nothing,
// hpackHuffmanLength answers 2^31 - 1 ("send the octets raw"), and a cursor
// over such a window reads nothing, answering HPACK_ERR_TRUNCATED (-1).
import {
  HpackCursor,
  HpackHuffman,
  hpackDecodeInteger,
  hpackHuffmanDecode,
  hpackHuffmanEncode,
  hpackHuffmanLength,
} from "nish/net/hpack";

export const main = (): i32 => {
  // Read from an array, so the call has no constant argument the compiler
  // refuses (docs/LANGUAGE.md, "Contracts a call must meet").
  const hidden: i32[] = [-1, 2];
  const h = new HpackHuffman();
  const src: u8[] = [31];
  const out: u8[] = [];
  console.log(`a window of 1 byte: ${hpackHuffmanDecode(h, src, 0, 1, out)}`);
  const before: i32 = toI32(out.length);
  console.log(`a window before the start: ${hpackHuffmanDecode(h, src, hidden[0], 1, out)}`);
  console.log(`bytes appended: ${toI32(out.length) - before}`);
  console.log(`the length of 1 byte: ${hpackHuffmanLength(h, src, 0, 1)}`);
  console.log(`the length of 2 bytes of 1: ${hpackHuffmanLength(h, src, 0, hidden[1])}`);
  const enc: u8[] = [];
  console.log(`encoding 2 bytes of 1: ${hpackHuffmanEncode(h, src, 0, hidden[1], enc)}, ${toI32(enc.length)} appended`);
  console.log(`encoding 1 byte: ${hpackHuffmanEncode(h, src, 0, 1, enc)}`);
  const inside = new HpackCursor(src, 0, 1);
  console.log(`a cursor over 1 byte reads: ${hpackDecodeInteger(inside, 7)}`);
  const outside = new HpackCursor(src, 0, hidden[1]);
  console.log(`a cursor over 2 bytes of 1 reads: ${hpackDecodeInteger(outside, 7)}`);
  return 0;
};
