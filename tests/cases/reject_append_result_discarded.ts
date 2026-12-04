// `appendFileSync` answers a `Result`, so a bare call is refused as
// `writeFileSync`'s is.
export const main = (): i32 => {
  appendFileSync("build/test/reject_append_result_discarded.txt", "lost\n");
  return 0;
};
