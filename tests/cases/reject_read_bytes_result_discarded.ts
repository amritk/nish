// `readBytesSync` answers a `Result`: a read whose bytes are dropped is refused
// as `readFileSync`'s is.
export const main = (): i32 => {
  readBytesSync("build/test/reject_read_bytes_result_discarded.bin");
  return 0;
};
