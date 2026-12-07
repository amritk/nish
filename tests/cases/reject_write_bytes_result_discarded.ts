// The byte form of `writeFileSync` answers a `Result` as the string form does,
// so a bare call is refused.
export const main = (): i32 => {
  const bytes: u8[] = [0x00, 0xff];
  writeFileSync("build/test/reject_write_bytes_result_discarded.bin", bytes);
  return 0;
};
