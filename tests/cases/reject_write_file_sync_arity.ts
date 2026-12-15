// `writeFileSync` takes a path and its data, and a mode third: a fourth
// argument is no overload of it.
export const main = (): i32 => {
  const w = writeFileSync("build/test/reject_write_file_sync_arity", "x", 0o600, 0o600);
  return w.ok ? 0 : 1;
};
