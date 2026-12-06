// NL9022: `has` and then `get` on the same key hash it and search the table
// twice, where one `get` tested with `!== undefined` does it once.
export const lookup = (m: Map<string, i32>, k: string): i32 => {
  if (m.has(k)) {
    return m.get(k) ?? 0;
  }
  return -1;
};
