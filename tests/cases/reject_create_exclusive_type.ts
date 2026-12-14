// `createFileSync`'s data is a string; a `u8[]` has no exclusive form.
export const main = (): i32 => {
  const bytes: u8[] = [120];
  const c = createFileSync("build/test/a.lock", bytes, 0o600);
  return c.ok ? 0 : 1;
};
