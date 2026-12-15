// `createFileSync` takes a path, the data and a mode: there is no form that
// leaves the mode to a default.
export const main = (): i32 => {
  const c = createFileSync("build/test/reject_create_file_sync_arity", "x");
  return c.ok ? 0 : 1;
};
