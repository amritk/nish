// `createFileSync` answers a `Result`: a lock taken without reading whether it
// was won is refused.
export const main = (): i32 => {
  createFileSync("build/test/reject_create_file_result_discarded.lock", "pid", 0o600);
  return 0;
};
