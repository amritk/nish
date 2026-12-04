// `readFileSync` answers a `Result`: a read whose answer is dropped is refused
// like any other.
export const main = (): i32 => {
  readFileSync("build/test/reject_read_result_discarded.txt");
  return 0;
};
