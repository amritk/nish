// The mode is an `i32`; a string spelling of it is not converted.
export const main = (): i32 => {
  const w = writeFileSync("build/test/reject_write_file_sync_mode_type", "x", "600");
  return w.ok ? 0 : 1;
};
