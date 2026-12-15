// The mode form of `writeFileSync` answers a `Result` as the string form does,
// so a bare call is refused.
export const main = (): i32 => {
  writeFileSync("build/test/reject_write_mode_result_discarded.txt", "secret", 0o600);
  return 0;
};
