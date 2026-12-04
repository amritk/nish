// `writeFileSync` answers a `Result`, and a write whose failure is dropped on
// the floor is refused: the caller handles the errno or hands it on.
export const main = (): i32 => {
  writeFileSync("build/test/reject_write_result_discarded.txt", "lost\n");
  return 0;
};
