// The Huffman primitives take a window too, and refuse one outside the
// buffer the same way, here with a negative offset. The offset is a
// constant, so the call breaks `hpackHuffmanDecode`'s contract at compile
// time and is refused with NL2828 (docs/LANGUAGE.md, "Contracts a call must
// meet"); a run-time offset still panics.
import { HpackHuffman, hpackHuffmanDecode } from "nish/net/hpack";

export const main = (): i32 => {
  const h = new HpackHuffman();
  const src: u8[] = [31];
  const out: u8[] = [];
  console.log(`a window of 1 byte: ${hpackHuffmanDecode(h, src, 0, 1, out)}`);
  console.log(`unreachable: ${hpackHuffmanDecode(h, src, -1, 1, out)}`);
  return 0;
};
