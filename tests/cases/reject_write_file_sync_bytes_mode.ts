// The mode form writes a string: `writeFileSync(path, bytes, mode)` is not
// one of its overloads, so the bytes are refused where the string goes.
export const main = (): i32 => {
  const bytes: u8[] = [1, 2, 3];
  const w = writeFileSync("build/test/reject_write_file_sync_bytes_mode", bytes, 0o600);
  return w.ok ? 0 : 1;
};
