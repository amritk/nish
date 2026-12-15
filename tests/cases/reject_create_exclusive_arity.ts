// `createFileSync` takes a path, the data and a mode: three arguments.
export const main = (): i32 => {
  const c = createFileSync("build/test/a.lock", "x", 0o600, 0);
  return c.ok ? 0 : 1;
};
