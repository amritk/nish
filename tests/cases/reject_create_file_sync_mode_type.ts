// `createFileSync`'s mode is an `i32`; an `f64` is not narrowed to one.
export const main = (): i32 => {
  const mode: f64 = 384.5;
  const c = createFileSync("build/test/reject_create_file_sync_mode_type", "x", mode);
  return c.ok ? 0 : 1;
};
